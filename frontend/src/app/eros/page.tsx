import type { Metadata } from "next";
import ErosClient from "./ErosClient";

export const metadata: Metadata = {
  title: "FLUX Studio — AI Image Generator",
  description:
    "Generate stunning, photorealistic AI images with FLUX 2 Pro from Black Forest Labs. Use Higsfield’s FLUX Studio for cinematic portraits and fantasy landscapes.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "FLUX Studio — AI Image Generator | Higsfield",
    description:
      "The most powerful AI image generator powered by FLUX 2 Pro. Create cinematic portraits, fantasy landscapes, and photorealistic visuals in seconds.",
    siteName: "Higsfield",
    type: "website",
    url: "https://higsfield.in/eros",
  },
};

export default function ErosPage() {
  return <ErosClient />;
}
