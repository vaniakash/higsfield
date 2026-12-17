import { Metadata } from 'next';
import HomePageClient from './HomePageClient';

export const metadata: Metadata = {
  title: { absolute: "Higsfield — AI Influencer, Image & Video Generator" },
  description:
    "Create AI influencers, generate images, and turn photos into videos with Higsfield. Keep your virtual characters consistent across posts and campaigns.",
  alternates: {
    canonical: "https://higsfield.in",
  },
  openGraph: {
    title: "Higsfield — AI Influencer Generator | Create AI Models, Images & Videos",
    description:
      "Create photorealistic AI influencers, cinematic videos, and premium AI images in seconds with Higsfield.",
    url: "https://higsfield.in",
    siteName: "Higsfield",
    images: [{ url: "/higsfield.png", width: 512, height: 512, alt: "Higsfield" }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  return <HomePageClient />;
}

