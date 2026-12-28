import { ObjectId } from "mongodb";
import { identityPrompt, submitOnce } from "@/lib/fal-avatar-gen";
import { trainings, trigger } from "@/lib/studio-training";

export const sizes = {
  "4:5": { width: 896, height: 1120 },
  "1:1": { width: 1024, height: 1024 },
  "9:16": { width: 720, height: 1280 },
  "16:9": { width: 1280, height: 720 },
};

export async function studioImage(form: FormData, email: string, prompt: string, refs: string[]) {
  const ratio = String(form.get("ratio"));
  if (!Object.hasOwn(sizes, ratio)) throw new Error("Invalid ratio");
  const adapter = String(form.get("adapter") || "");
  if (adapter) {
    if (refs.length || !ObjectId.isValid(adapter)) throw new Error("Invalid adapter");
    const job = await (await trainings()).findOne({ _id: new ObjectId(adapter), email, status: "ready" });
    if (!job?.weights) throw new Error("Training is unavailable");
    const model = "fal-ai/flux-lora";
    const result = await submitOnce(model, {
      prompt: "Photo of " + trigger + ", " + prompt,
      image_size: sizes[ratio as keyof typeof sizes],
      loras: [{ path: job.weights, scale: 1 }], num_images: 1,
    });
    return { model, result };
  }
  const model = refs.length ? "blackforestlabs/flux-3.1/edit-image" : "blackforestlabs/flux-3.1/text-to-image";
  const result = await submitOnce(model, {
    prompt: refs.length ? identityPrompt(prompt, refs.length) : prompt,
    ...(refs.length ? { image_urls: refs } : {}),
    aspect_ratio: ratio, resolution: "1k", output_format: "jpeg",
  });
  return { model, result };
}
