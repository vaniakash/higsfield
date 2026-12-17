import { Metadata } from 'next';
import HomePageClient from './HomePageClient';

export const metadata: Metadata = {
  title: "Higsfield — AI Influencer Generator | Create AI Models, Images & Videos",
  description:
    "Higsfield is the #1 AI Influencer Generator. Create photorealistic AI models, cinematic AI videos, and consistent virtual influencers in seconds. Start free.",
  alternates: {
    canonical: "https://fanique.in",
  },
  openGraph: {
    title: "Higsfield — AI Influencer Generator | Create AI Models, Images & Videos",
    description:
      "Create photorealistic AI influencers, cinematic videos, and premium AI images in seconds with Higsfield.",
    url: "https://fanique.in",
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

