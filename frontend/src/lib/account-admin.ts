import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export async function isAccountAdmin(user?: { id?: string; email?: string | null }) {
  if (!user?.id || !user.email) return false;
  await connectDB();
  return Boolean(await User.exists({ _id: user.id, email: user.email, isAdmin: true }));
}
