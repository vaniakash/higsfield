/**
 * generate-images.ts — MCP tool: generate_images
 *
 * Generates identity-consistent photos of one of the authenticated user's saved avatars
 * across one or more scenes in parallel using fal-ai/flux-2-pro/edit.
 *
 * Flow:
 *  1. Resolve the avatar strictly for the authenticated MCP user (by _id or clientId).
 *  2. Verify the avatar exists AND has a reference image (fail loudly if not, returning
 *     the user's available avatars so Claude can self-correct or ask the user).
 *  3. Ensure the reference image is a publicly reachable HTTPS URL for fal.
 *  4. Run all requested scenes in parallel via the shared generateWithReferences helper.
 *  5. Mirror outputs to Cloudinary + save to GalleryImage, deduct credits for succeeded images.
 *
 * Credit cost: 500 internal credits = 5 displayed credits per image.
 */

import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { UserAvatar } from "@/models/UserAvatar";
import { GalleryImage } from "@/models/GalleryImage";
import {
  FAL_MODEL_ID,
  ensurePublicReferenceUrl,
  generateWithReferences,
  type AspectRatio,
} from "@/lib/fal-avatar-gen";
import { getUserAvatarSummaries } from "./list-avatars";
import type { McpToolDefinition, McpCallToolResult, McpUserContext } from "./types";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
  secure: true,
});

export const AVATAR_IMAGE_CREDIT_COST = 500; // 500 internal = 5 displayed credits per image
const MAX_BATCH_IMAGES = 6;
const VALID_ASPECT_RATIOS: AspectRatio[] = ["4:5", "1:1", "9:16"];

// ── Tool definition ───────────────────────────────────────────────────────────

export const generateImagesDefinition: McpToolDefinition = {
  name: "generate_images",
  description:
    "Always call list_avatars first. Never call generate_images without a valid avatar_id from list_avatars. " +
    "Generates one or more identity-consistent photos of the user's saved avatar across the requested scenes " +
    "using fal-ai/flux-2-pro/edit with the avatar's reference image attached server-side. " +
    "Use this whenever the user asks for photos or posts of a named avatar (e.g. 'Create 6 photos of Maya...'). " +
    "If the avatar doesn't exist or has no reference image, tell the user to create or update one at https://www.fanique.in/avatar. " +
    `Costs ${AVATAR_IMAGE_CREDIT_COST / 100} credits per image.`,
  inputSchema: {
    type: "object",
    properties: {
      avatar_id: {
        type: "string",
        description:
          "Required. Exact avatar 'id' returned by list_avatars. Never pass a guessed id or unverified name.",
        minLength: 1,
      },
      scenes: {
        type: "array",
        description:
          "Scene descriptions for the avatar (e.g. ['rooftop at golden hour', 'cozy cafe with iced latte']). " +
          "Each scene is generated in parallel with the avatar's face preserved.",
        items: {
          type: "string",
          minLength: 1,
          maxLength: 800,
        },
        minItems: 1,
        maxItems: MAX_BATCH_IMAGES,
      },
      aspect_ratio: {
        type: "string",
        description: "Output aspect ratio. Defaults to '4:5'.",
        enum: ["4:5", "1:1", "9:16"],
      },
      count: {
        type: "number",
        description:
          `Optional total number of images to generate (1–${MAX_BATCH_IMAGES}). Defaults to scenes.length. ` +
          "If count exceeds scenes.length, scenes are cycled to reach count.",
        minimum: 1,
        maximum: MAX_BATCH_IMAGES,
      },
    },
    required: ["avatar_id", "scenes"],
    additionalProperties: false,
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildAvatarScenePrompt(avatarName: string, scene: string): string {
  return (
    `Image 1 is the reference person (${avatarName}). ` +
    `Create a photorealistic photo of the exact same person from Image 1 in the following scene: ${scene.trim()}. ` +
    "Keep her face, facial structure, skin tone, and identity identical to Image 1."
  );
}

async function mirrorToCloudinaryAndGallery(params: {
  falUrl: string;
  userEmail: string;
  prompt: string;
  durationMs: number;
}): Promise<string> {
  let finalUrl = params.falUrl;
  let publicId = params.falUrl;

  try {
    const uploaded = await cloudinary.uploader.upload(params.falUrl, {
      folder: "eromify/avatar-posts",
      resource_type: "image",
    });
    finalUrl = uploaded.secure_url;
    publicId = uploaded.public_id;
  } catch (uploadErr) {
    console.warn("[mcp:generate_images] Cloudinary mirror failed, using fal URL:", uploadErr);
  }

  GalleryImage.create({
    userEmail: params.userEmail,
    userName: params.userEmail,
    cloudinaryUrl: finalUrl,
    cloudinaryPublicId: publicId,
    prompt: params.prompt,
    mode: "avatar-post",
    model: FAL_MODEL_ID,
    generationMs: params.durationMs,
  }).catch((err) => {
    console.warn("[mcp:generate_images] GalleryImage save failed:", err);
  });

  return finalUrl;
}

// ── Tool handler ──────────────────────────────────────────────────────────────

export interface GenerateImagesInput {
  avatar_id: string;
  scenes: string[];
  aspect_ratio?: AspectRatio;
  count?: number;
}

export async function executeGenerateImages(
  input: GenerateImagesInput,
  user: McpUserContext
): Promise<McpCallToolResult> {
  const avatarId = typeof input.avatar_id === "string" ? input.avatar_id.trim() : "";
  const rawScenes = Array.isArray(input.scenes) ? input.scenes : [];
  const cleanScenes = rawScenes
    .map((s) => (typeof s === "string" ? s.trim() : ""))
    .filter((s) => s.length > 0);

  if (!avatarId) {
    const availableAvatars = await getUserAvatarSummaries(user.email);
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            error: "avatar_id is required. Call list_avatars first to obtain a valid avatar_id.",
            available_avatars: availableAvatars,
          },
          null,
          2
        ),
      }],
    };
  }

  if (cleanScenes.length === 0) {
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify({
          error: "scenes must contain at least one non-empty scene description.",
        }, null, 2),
      }],
    };
  }

  const aspectRatio: AspectRatio = VALID_ASPECT_RATIOS.includes(input.aspect_ratio as AspectRatio)
    ? (input.aspect_ratio as AspectRatio)
    : "4:5";

  const requestedCount =
    typeof input.count === "number" && Number.isFinite(input.count)
      ? Math.min(Math.max(Math.round(input.count), 1), MAX_BATCH_IMAGES)
      : Math.min(cleanScenes.length, MAX_BATCH_IMAGES);

  const targetScenes = Array.from(
    { length: requestedCount },
    (_, idx) => cleanScenes[idx % cleanScenes.length]
  );

  // ── 1. Load avatar owned by this authenticated user ──────────────────────
  await connectDB();

  const matchClauses: Record<string, unknown>[] = [{ clientId: avatarId }];
  if (mongoose.Types.ObjectId.isValid(avatarId)) {
    matchClauses.unshift({ _id: new mongoose.Types.ObjectId(avatarId) });
  }

  const avatar = await UserAvatar.findOne({
    userEmail: user.email,
    $or: matchClauses,
  }).lean();

  if (!avatar) {
    const availableAvatars = await getUserAvatarSummaries(user.email);
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            error: `Avatar "${avatarId}" was not found for your account.`,
            instructions:
              availableAvatars.length > 0
                ? "Pick a valid 'id' from available_avatars and retry, or ask the user which avatar to use."
                : "No avatars exist on this account. Tell the user to create one at https://www.fanique.in/avatar.",
            available_avatars: availableAvatars,
          },
          null,
          2
        ),
      }],
    };
  }

  if (!avatar.baseImage || !avatar.baseImage.trim()) {
    const availableAvatars = await getUserAvatarSummaries(user.email);
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            error: `Avatar "${avatar.name}" (${avatar._id.toString()}) has no reference image. Refusing to generate without a reference photo.`,
            instructions: "Ask the user to upload a reference photo for this avatar at https://www.fanique.in/avatar or choose another avatar from available_avatars.",
            available_avatars: availableAvatars,
          },
          null,
          2
        ),
      }],
    };
  }

  // ── 2. Ensure publicly reachable reference URL ───────────────────────────
  let referenceUrl: string;
  try {
    referenceUrl = await ensurePublicReferenceUrl(avatar.baseImage);
  } catch (err) {
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            error: `Failed to prepare reference image for "${avatar.name}": ${
              err instanceof Error ? err.message : "Invalid reference image"
            }. Credits were not deducted.`,
          },
          null,
          2
        ),
      }],
    };
  }

  // ── 3. Credit check ──────────────────────────────────────────────────────
  const totalCost = targetScenes.length * AVATAR_IMAGE_CREDIT_COST;
  if (user.credits < totalCost) {
    const have = Math.floor(user.credits / 100);
    const need = Math.floor(totalCost / 100);
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            error: `Insufficient credits: generating ${targetScenes.length} image${
              targetScenes.length > 1 ? "s" : ""
            } costs ${need} credits, but you only have ${have}. Top up at https://www.fanique.in/pricing.`,
          },
          null,
          2
        ),
      }],
    };
  }

  // ── 4. Generate all scenes in parallel via fal-ai/flux-2-pro/edit ────────
  const startedAt = Date.now();
  const results = await Promise.allSettled(
    targetScenes.map(async (scene, idx) => {
      const t0 = Date.now();
      const prompt = buildAvatarScenePrompt(avatar.name, scene);
      const gen = await generateWithReferences({
        prompt,
        referenceUrls: [referenceUrl],
        aspectRatio,
        source: `mcp:generate_images[${idx}]`,
      });

      const finalUrl = await mirrorToCloudinaryAndGallery({
        falUrl: gen.imageUrls[0],
        userEmail: user.email,
        prompt: scene,
        durationMs: Date.now() - t0,
      });

      return {
        index: idx + 1,
        scene,
        url: finalUrl,
        seed: gen.seed,
        request_id: gen.requestId,
      };
    })
  );

  const images: Array<{
    index: number;
    scene: string;
    url: string;
    seed: number;
    request_id: string;
  }> = [];
  const errors: Array<{ index: number; scene: string; error: string }> = [];

  results.forEach((res, idx) => {
    if (res.status === "fulfilled") {
      images.push(res.value);
    } else {
      const msg = res.reason instanceof Error ? res.reason.message : "Unknown generation error";
      errors.push({ index: idx + 1, scene: targetScenes[idx], error: msg });
    }
  });

  if (images.length === 0) {
    return {
      isError: true,
      content: [{
        type: "text",
        text: JSON.stringify(
          {
            error: "All image generations failed. No credits were deducted.",
            failures: errors,
          },
          null,
          2
        ),
      }],
    };
  }

  // ── 5. Deduct credits only for succeeded images ──────────────────────────
  const deductInternal = images.length * AVATAR_IMAGE_CREDIT_COST;
  await User.updateOne(
    { _id: user._id },
    { $inc: { credits: -deductInternal } }
  );

  const creditsUsedDisplay = deductInternal / 100;
  const creditsRemainingDisplay = Math.max(0, Math.floor((user.credits - deductInternal) / 100));

  return {
    content: [{
      type: "text",
      text: JSON.stringify(
        {
          avatar: {
            id: avatar._id.toString(),
            name: avatar.name,
            reference_url: referenceUrl,
          },
          model: FAL_MODEL_ID,
          aspect_ratio: aspectRatio,
          duration_ms: Date.now() - startedAt,
          credits_used: creditsUsedDisplay,
          credits_remaining: creditsRemainingDisplay,
          images,
          ...(errors.length > 0 ? { partial_failures: errors } : {}),
        },
        null,
        2
      ),
    }],
  };
}
