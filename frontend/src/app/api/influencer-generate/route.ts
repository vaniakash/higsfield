import { NextRequest, NextResponse } from "next/server";
import { imageCost, imageSettings } from "@/lib/image-workspace";
import { studioImage } from "@/lib/studio-image";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { GalleryImage } from "@/models/GalleryImage";
import { User } from "@/models/User";
import { UserAvatar } from "@/models/UserAvatar";
import {
  ensurePublicReferenceUrl, FalGenerationError, FAL_MODEL_ID, FAL_TEXT_MODEL_ID,
  generatePortrait, generateWithReferences, identityPrompt, submitOnce,
} from "@/lib/fal-avatar-gen";
import { safeError } from "@/lib/generation-error";

export const maxDuration = 300;


function invalid(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

async function prepareUpload(file: File) {
  if (!file.size || file.size > 10 * 1024 * 1024) throw new Error("Invalid file size");
  const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40000000 });
  const { format } = await image.metadata();
  if (!["png", "webp", "jpeg"].includes(format ?? "")) throw new Error("Invalid format");
  const bytes = await image.rotate().resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 92 }).toBuffer();
  return "data:image/jpeg;base64," + bytes.toString("base64");
}

export async function POST(req: NextRequest) {
  const started = Date.now();
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return invalid("Authentication required", 401);
  const form = await req.formData();
  const mode = form.get("mode");
  const text = form.get("prompt");
  const avatarId = form.get("avatarId");
  if (mode !== "text2img" && mode !== "edit" && mode !== "multiref") return invalid("Invalid mode");
  if (typeof text !== "string" || !text.trim() || text.length > 3000) return invalid("Enter a scene of up to 3,000 characters.");
  if (avatarId !== null && (mode !== "multiref" || typeof avatarId !== "string" || !avatarId.trim())) {
    return invalid("Select an avatar in Multi-Reference mode.");
  }
  const prompt = text.trim();
  const workspace = form.get("studio") === "image";
  const settings = workspace ? imageSettings(form) : null;
  if (workspace && !settings) return invalid("Check your model and image settings.");
  const cost = settings ? imageCost(settings.resolution) : 5;
  const studio = form.get("studio") === "canvas";
  const angles = form.getAll("angle");
  if (angles.length && (!studio || angles.length > 2 || mode !== "multiref" || avatarId)) return invalid("Invalid angles.");
  const source = form.get(mode === "edit" ? "image" : "ref1");
  const extra = form.get("ref2");
  if (mode !== "text2img" && !avatarId && !(source instanceof File)) return invalid("A reference image is required.");
  if (avatarId && source) return invalid("Choose one primary identity.");
  if (extra && !(extra instanceof File)) return invalid("Invalid second reference.");
  if (!process.env.FAL_KEY || !process.env.CLOUDINARY_API_SECRET || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_CLOUD_NAME) {
    return invalid("Image generation is temporarily unavailable.", 503);
  }

  const db = await connectDB();
  const avatar = avatarId ? await UserAvatar.findOne({ userEmail: email, clientId: avatarId }).lean() : null;
  if (avatarId && !avatar?.baseImage) return invalid("Saved avatar unavailable. Check your avatar and try again.", 404);
  const lock = new Date(Date.now() + maxDuration * 1000);
  const user = await User.findOneAndUpdate(
    { email, credits: { $gte: cost }, $or: [{ influencerLock: null }, { influencerLock: { $lte: new Date() } }] },
    { $set: { influencerLock: lock } }
  );
  if (!user) {
    if (await User.exists({ email, credits: { $gte: cost } })) return invalid("An image is already generating.", 409);
    return NextResponse.json({ error: "You need " + cost + " credits.", code: "INSUFFICIENT_CREDITS" }, { status: 402 });
  }
  const owner = { _id: user._id, influencerLock: lock };
  try {
    const refs = avatar ? [avatar.baseImage, ...(avatar.approvedViews ?? [])] : [];
    const style = mode === "multiref" && extra instanceof File && form.get("ref2Role") === "style";
    try {
      if (mode !== "text2img" && source instanceof File) refs.push(await prepareUpload(source));
      for (const angle of angles) {
        if (!(angle instanceof File)) return invalid("Invalid reference");
        refs.push(await prepareUpload(angle));
      }
      if (mode === "multiref" && extra instanceof File) refs.push(await prepareUpload(extra));
    } catch {
      return invalid("Use JPEG, PNG or WebP images up to 10 MB and 40 megapixels each.");
    }
    const { model, result } = settings
      ? await createImage(settings, prompt, refs, Boolean(avatar))
      : studio ? await studioImage(form, email, prompt, refs) : {
      model: mode === "text2img" ? FAL_TEXT_MODEL_ID : FAL_MODEL_ID,
      result: mode === "text2img" ? await generatePortrait(prompt) : await generateWithReferences({
      prompt: mode === "edit" ? prompt : identityPrompt(prompt, refs.length - Number(style), style),
      referenceUrls: await Promise.all(refs.map(ensurePublicReferenceUrl)),
      aspectRatio: "1:1",
      }),
    };
    const generationMs = Date.now() - started;
    const image = await cloudinary.uploader.upload(result.imageUrls[0], {
      folder: "eromify/influencer-gallery", resource_type: "image",
    });
    await db.connection.transaction(async transaction => {
      const charge = await User.updateOne(
        { ...owner, credits: { $gte: cost } },
        { $inc: { credits: -cost }, $unset: { influencerLock: 1 } },
        { session: transaction }
      );
      if (!charge.modifiedCount) throw new Error("Balance or lock changed");
      await GalleryImage.create([{
        userEmail: email, userName: session.user?.name ?? undefined, cloudinaryUrl: image.secure_url,
        cloudinaryPublicId: image.public_id, prompt, mode, generationMs, model, avatarId: avatar?.clientId,
      }], { session: transaction });
    });
    return NextResponse.json({ image: image.secure_url, mode, generationMs });
  } catch (error) {
    const status = error instanceof FalGenerationError ? error.status : undefined;
    console.error("[influencer-generate] generation failed", status ?? "processing");
    const failure = safeError(status === 429 ? "RATE_LIMITED" : "GENERATION_FAILED");
    return NextResponse.json(failure.json, { status: failure.status });
  } finally {
    await User.updateOne(owner, { $unset: { influencerLock: 1 } }).catch(() => console.error("Generation lock cleanup failed"));
  }
}

async function createImage(settings: NonNullable<ReturnType<typeof imageSettings>>, prompt: string, refs: string[], avatar: boolean) {
  const nano = settings.model === "nano-banana-3";
  const model = nano
    ? (refs.length ? "google/nano-banana-3/edit" : "google/nano-banana-3")
    : (refs.length ? "blackforestlabs/flux-3.1/edit-image" : "blackforestlabs/flux-3.1/text-to-image");
  const result = await submitOnce(model, {
    prompt: avatar ? identityPrompt(prompt, refs.length) : prompt,
    ...(refs.length ? { image_urls: refs } : {}),
    aspect_ratio: settings.ratio,
    output_format: settings.format.toLowerCase(),
    resolution: nano ? settings.resolution : settings.resolution.toLowerCase(),
    ...(nano ? {
      thinking_level: settings.level.toLowerCase(),
      background: settings.background.toLowerCase(),
      num_images: 1,
      limit_generations: true,
    } : {}),
  });
  return { model, result };
}
