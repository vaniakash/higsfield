import { IMAGE_GENERATION_COST } from "./image-generation-cost";

export const imageModels = [
  { id: "nano-banana-3", label: "Nano Banana 3" },
  { id: "flux-3.1", label: "FLUX 3.1" },
];
export const ratios = ["3:4", "4:5", "1:1", "9:16", "16:9", "4:3", "3:2", "2:3"];
export const resolutions = ["1K", "2K"];
export const levels = ["Minimal", "Medium", "High"];
export const backgrounds = ["Auto", "Opaque", "Transparent"];
export const formats = ["PNG", "JPEG", "WebP"];

export function imageCost(resolution: string) {
  return resolution === "2K" ? IMAGE_GENERATION_COST * 2 : IMAGE_GENERATION_COST;
}

export function imageSettings(form: FormData) {
  const model = String(form.get("model"));
  const ratio = String(form.get("ratio"));
  const resolution = String(form.get("resolution"));
  const format = String(form.get("format"));
  const level = String(form.get("level"));
  const background = String(form.get("background"));
  if (!imageModels.some(m => m.id === model) || !ratios.includes(ratio) || !resolutions.includes(resolution)
    || !formats.includes(format) || !levels.includes(level) || !backgrounds.includes(background)
    || (background === "Transparent" && format !== "PNG")
    || (model === "flux-3.1" && format === "WebP")) return null;
  return { model, ratio, resolution, format, level, background };
}
