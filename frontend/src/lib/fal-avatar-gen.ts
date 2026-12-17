/**
 * Server-side helper for fal-ai/flux-2-pro/edit.
 *
 * SERVER ONLY. Never import this file from client/browser code.
 * Requires FAL_KEY in the server environment (the fal client reads it automatically).
 *
 * Schema verified against https://fal.ai/models/fal-ai/flux-2-pro/edit/llms.txt
 *   required: prompt (string), image_urls (string[])
 *   optional: image_size, seed, safety_tolerance, enable_safety_checker,
 *             output_format ("jpeg" | "png"), sync_mode
 *   output:   { images: [{ url, ... }], seed }
 */
import { fal } from "@fal-ai/client";
import { v2 as cloudinary } from "cloudinary";

fal.config({ credentials: process.env.FAL_KEY });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
  secure: true,
});

export const FAL_MODEL_ID = "fal-ai/flux-2-pro/edit";

export type AspectRatio = "4:5" | "1:1" | "9:16";

// Custom sizes are passed as { width, height }. Both must be > 0 and <= 14142.
const SIZES: Record<AspectRatio, { width: number; height: number }> = {
  "4:5": { width: 1024, height: 1280 }, // Instagram feed portrait
  "1:1": { width: 1024, height: 1024 },
  "9:16": { width: 864, height: 1536 }, // stories / reels
};

export interface GenerateInput {
  prompt: string;
  /** Publicly reachable URLs: avatar reference photo(s) first, then product photo(s). */
  referenceUrls: string[];
  aspectRatio?: AspectRatio;
  seed?: number;
  /** Optional caller label for payload comparison logs (e.g. "mcp:generate_images"). */
  source?: string;
}

export interface GenerateResult {
  requestId: string;
  seed: number;
  imageUrls: string[];
}

export class FalGenerationError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "FalGenerationError";
  }
}

/**
 * Ensures an avatar reference image is a publicly reachable HTTP(S) URL for fal.
 * Converts base64 data URIs (from uploaded avatars) via Cloudinary and resolves
 * site-relative paths against NEXTAUTH_URL.
 */
export async function ensurePublicReferenceUrl(rawRef: string): Promise<string> {
  const trimmed = rawRef?.trim();
  if (!trimmed) {
    throw new FalGenerationError("Avatar reference image is empty.");
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("data:image/")) {
    const uploaded = await cloudinary.uploader.upload(trimmed, {
      folder: "eromify/avatar-refs",
      resource_type: "image",
    });
    return uploaded.secure_url;
  }

  if (trimmed.startsWith("/")) {
    const base = (process.env.NEXTAUTH_URL ?? "https://www.fanique.in").replace(/\/$/, "");
    return `${base}${trimmed}`;
  }

  throw new FalGenerationError("Avatar reference image must be a valid HTTP(S) URL or image data URI.");
}

export async function generateWithReferences(input: GenerateInput): Promise<GenerateResult> {
  if (!process.env.FAL_KEY) {
    throw new FalGenerationError("FAL_KEY is not configured on the server.", 500);
  }

  // Fail loudly instead of generating a random face.
  if (!input.referenceUrls || input.referenceUrls.length === 0) {
    throw new FalGenerationError(
      "No reference images supplied. Refusing to generate without the avatar/product reference."
    );
  }
  if (!input.prompt?.trim()) {
    throw new FalGenerationError("Prompt is required.");
  }

  const aspectRatio: AspectRatio = input.aspectRatio ?? "4:5";
  const payload = {
    prompt: input.prompt.trim(),
    image_urls: input.referenceUrls,
    image_size: SIZES[aspectRatio] ?? SIZES["4:5"],
    output_format: "jpeg" as const,
    ...(input.seed !== undefined ? { seed: input.seed } : {}),
  };

  console.log(
    `[fal-avatar-gen] source=${input.source ?? "unknown"} model=${FAL_MODEL_ID} payload=${JSON.stringify({
      image_urls: payload.image_urls,
      image_size: payload.image_size,
      output_format: payload.output_format,
      seed: payload.seed,
      prompt: payload.prompt.slice(0, 180),
    })}`
  );

  try {
    const result = await fal.subscribe(FAL_MODEL_ID, {
      input: payload,
      logs: false,
    });

    const data = result.data as { images?: { url: string }[]; seed?: number };
    const imageUrls = (data?.images ?? []).map((i) => i.url).filter(Boolean);

    if (imageUrls.length === 0) {
      throw new FalGenerationError("fal returned no generated images.");
    }

    return {
      requestId: result.requestId,
      seed: data?.seed ?? 0,
      imageUrls,
    };
  } catch (err: unknown) {
    if (err instanceof FalGenerationError) throw err;

    // Do NOT retry automatically: a second submit is a new billable job.
    const falErr = err as { status?: number; body?: { detail?: unknown }; message?: string };
    const status = falErr?.status;
    if (status === 403) {
      // "Exhausted balance" means the integration works and the account needs credits.
      const detail =
        typeof falErr?.body?.detail === "string"
          ? falErr.body.detail
          : falErr?.message ?? "account locked or out of credits";
      throw new FalGenerationError(
        `fal returned 403: ${detail}. Check https://fal.ai/dashboard/usage-billing/credits`,
        403
      );
    }
    throw new FalGenerationError(falErr?.message ?? "fal request failed", status);
  }
}
