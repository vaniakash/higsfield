import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { GalleryImage } from "@/models/GalleryImage";
import { v2 as cloudinary } from "cloudinary";
import {
  translateProviderStatus,
  safeError,
  logProviderError,
} from "@/lib/generation-error";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
  secure: true,
});

const GEN_API = "https://gen.pollinations.ai";

async function uploadDataUri(dataUri: string, folder: string): Promise<string> {
  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "image",
  });
  return result.secure_url;
}

export async function POST(request: NextRequest) {
  const t0 = Date.now();
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findOne({ email: session.user.email });

    if (!user || (user.credits ?? 0) <= 0) {
      return NextResponse.json(
        { error: "You don't have enough credits for this generation.", code: "INSUFFICIENT_CREDITS" },
        { status: 402 }
      );
    }

    const { originalImage, faceImage, width, height } = await request.json();

    if (!originalImage || !faceImage) {
      return NextResponse.json(
        { error: "Both the original image and the face photo are required." },
        { status: 400 }
      );
    }

    const [originalUrl, faceUrl] = await Promise.all([
      uploadDataUri(originalImage, "eromify/face-swap/originals"),
      uploadDataUri(faceImage, "eromify/face-swap/faces"),
    ]);

    const swapPrompt =
      "Perform a high-quality, photorealistic face swap. Replace the face in the first image with the face from the second image. " +
      "Preserve the original body, pose, clothing, background, lighting, and skin tone context. " +
      "Blend the replacement face naturally — match skin tone, lighting direction, shadows, and scale precisely. " +
      "The result should look like a single, unedited photograph. " +
      "Do not change anything else in the scene.";

    const outWidth = Math.min(Math.max(width ?? 1024, 256), 1536);
    const outHeight = Math.min(Math.max(height ?? 1024, 256), 1536);

    const apiKey = process.env.POLLINATIONS_API_KEY;
    const url = new URL(`${GEN_API}/image/${encodeURIComponent(swapPrompt)}`);
    url.searchParams.set("model", "gptimage-large");
    url.searchParams.set("width", String(outWidth));
    url.searchParams.set("height", String(outHeight));
    url.searchParams.set("image", `${originalUrl}|${faceUrl}`);
    url.searchParams.set("nologo", "true");
    if (apiKey) url.searchParams.set("key", apiKey);

    const response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(180_000),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      const code = translateProviderStatus(response.status);
      logProviderError({
        route: "/api/face-swap",
        providerStatus: response.status,
        providerBody: body,
        model: "gptimage-large",
        userId: user._id?.toString(),
        durationMs: Date.now() - t0,
      });
      const err = safeError(code);
      return NextResponse.json(err.json, { status: err.status });
    }

    const contentType = response.headers.get("content-type") ?? "image/jpeg";
    const imageBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(imageBuffer).toString("base64");
    const dataUri = `data:${contentType};base64,${base64}`;

    try {
      const { secure_url: cloudinaryUrl, public_id: cloudinaryPublicId } =
        await cloudinary.uploader.upload(dataUri, {
          folder: "eromify/face-swap/results",
          resource_type: "image",
        });

      await GalleryImage.create({
        userEmail: session.user.email,
        userName: session.user.name ?? "",
        cloudinaryUrl,
        cloudinaryPublicId,
        prompt: swapPrompt,
        mode: "face-swap",
        model: "gptimage-large",
        generationMs: Date.now() - t0,
      });
    } catch (e) {
      console.warn("Cloudinary save failed (non-fatal):", e);
    }

    await User.updateOne({ _id: user._id }, { $inc: { credits: -1 } });

    return NextResponse.json({ image: dataUri });
  } catch (err: unknown) {
    console.error("[face-swap] Unexpected error:", err instanceof Error ? err.message : err);
    const { json, status } = safeError("GENERATION_FAILED", 500);
    return NextResponse.json(json, { status });
  }
}
