import { connectDB } from "@/lib/db";

export const trainer = "fal-ai/flux-lora-portrait-trainer";
export const trigger = "HGSUBJ";

export async function trainings() {
  const db = await connectDB();
  return db.connection.collection<{
    email: string;
    name: string;
    created: Date;
    requestId?: string;
    weights?: string;
    status: "starting" | "training" | "ready" | "failed";
  }>("studio_trainings");
}
