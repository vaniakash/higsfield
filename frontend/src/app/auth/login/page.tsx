import type { Metadata } from "next";
import { LoginView } from "@/components/auth/LoginView";

export const metadata: Metadata = {
  title: "Log In",
  description: "Sign in or create your Higsfield account to generate AI influencers, images, and videos.",
};

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const raw = Array.isArray(resolved.callbackUrl) ? resolved.callbackUrl[0] : resolved.callbackUrl;
  return <LoginView callbackUrl={raw} />;
}
