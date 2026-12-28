import { auth } from "@/auth";
import { isAccountAdmin } from "@/lib/account-admin";
import { enqueueOnce } from "@/lib/fal-avatar-gen";
import { trainer, trainings, trigger } from "@/lib/studio-training";
import { fal } from "@fal-ai/client";
import { zipSync } from "fflate";
import sharp from "sharp";
import { createHash } from "node:crypto";

export const maxDuration = 120;

function error(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function GET() {
  const user = (await auth())?.user;
  if (!user?.email || !await isAccountAdmin(user)) return Response.json({ admin: false, jobs: [] });
  const collection = await trainings();
  const jobs = await collection.find({ email: user.email }).sort({ created: -1 }).toArray();
  for (const job of jobs) {
    if (job.status !== "training" || !job.requestId) continue;
    const options = { requestId: job.requestId };
    try {
      const state = await fal.queue.status(trainer, options);
      if (state.status !== "COMPLETED") continue;
      const result = await fal.queue.result(trainer, options);
      const data = result.data as { diffusers_lora_file?: { url?: string } };
      const weights = data.diffusers_lora_file?.url;
      job.status = weights ? "ready" : "failed";
      await collection.updateOne({ _id: job._id }, { $set: { status: job.status, weights } });
    } catch (err) {
      if ((err as { status?: number }).status === 422) {
        job.status = "failed";
        await collection.updateOne({ _id: job._id }, { $set: { status: "failed" } });
      } else return error("Could not check training. Refresh to check the existing job.", 503);
    }
  }
  return Response.json({ admin: true, jobs: jobs.map(({ _id, name, status }) => ({ id: _id, name, status })) });
}

export async function POST(req: Request) {
  const user = (await auth())?.user;
  if (!user?.email || !await isAccountAdmin(user)) return error("Only account admins can start paid training.", 403);
  if (!process.env.FAL_KEY) return error("Training unavailable.", 503);
  const form = await req.formData();
  const name = String(form.get("name") ?? "").trim();
  const files = form.getAll("photos");
  if (!name || name.length > 40 || form.get("confirm") !== "train-1000" || files.length < 10 || files.length > 20) {
    return error("Name the identity, choose 10–20 portraits and confirm training.");
  }
  const images: Record<string, Uint8Array> = {};
  try {
    for (const file of files) {
      if (!(file instanceof File) || file.size > 512000) return error("Choose smaller training photos.");
      const photo = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 2000000 });
      const { width, height } = await photo.metadata();
      if (Math.min(width, height) < 256) return error("Each photo must be at least 256 pixels on both sides.");
      const jpg = await photo.jpeg({ quality: 93 }).toBuffer();
      const key = createHash("sha256").update(jpg).digest("hex");
      images[key + ".jpg"] = jpg;
    }
  } catch { return error("Could not read one of the training images."); }
  if (Object.keys(images).length !== files.length) return error("Remove duplicate photos before training.");
  const collection = await trainings();
  const email = user.email;
  await collection.createIndex({ email: 1, name: 1 }, { unique: true });
  const record = await collection.insertOne({ email, name, created: new Date(), status: "starting" }).catch(() => null);
  if (!record) return error("Unable to start. Check whether this name is already in use.", 409);
  const filter = { _id: record.insertedId };
  let submitting = false;
  try {
    const zip = zipSync(images, { level: 0 });
    const url = await fal.storage.upload(new File([new Uint8Array(zip)], "portraits.zip", { type: "application/zip" }));
    submitting = true;
    const requestId = await enqueueOnce(trainer, {
      images_data_url: url, steps: 1000, trigger_phrase: trigger, enable_safety_checker: true,
    });
    await collection.updateOne(filter, { $set: { requestId, status: "training" } });
    return Response.json({ id: record.insertedId });
  } catch {
    if (!submitting) await collection.deleteOne(filter);
    return error(submitting ? "Submission uncertain. Check the fal dashboard before starting another job." : "Upload failed before training.", 502);
  }
}
