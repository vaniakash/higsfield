import { Metadata } from "next";
import ExploreClient from "@/components/tools/ExploreClient";

const BASE = "https://higsfield.in";

export const metadata: Metadata = {
  title: "AI Influencer Studio — Browse & Create AI Influencers | Higsfield",
  description:
    "Explore trending AI influencers created by the Higsfield community. Browse photorealistic virtual models, copy generation prompts, and create your own AI influencer in seconds.",
  keywords:
    "AI influencer studio, virtual influencer gallery, AI model creator, AI influencer generator, create AI influencer, photorealistic virtual models, AI persona creator, Higsfield studio",
  alternates: {
    canonical: `${BASE}/ai-influencer-studio`,
  },
  openGraph: {
    title: "AI Influencer Studio — Trending AI Influencers | Higsfield",
    description:
      "Browse photorealistic AI influencers, copy prompts, and generate your own virtual personas using advanced AI models on Higsfield.",
    url: `${BASE}/ai-influencer-studio`,
    siteName: "Higsfield",
    type: "website",
    images: [
      {
        url: "https://higsfield.in/higsfield.png",
        width: 512,
        height: 512,
        alt: "Higsfield AI Influencer Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Influencer Studio | Higsfield",
    description:
      "Browse and create photorealistic AI influencers. No limits, no watermarks.",
    images: ["https://higsfield.in/higsfield.png"],
  },
};

// JSON-LD structured data for rich results
const collectionPageSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "AI Influencer Studio",
  description:
    "A curated gallery of photorealistic AI influencers created with Higsfield's advanced AI generation platform.",
  url: `${BASE}/ai-influencer-studio`,
  inLanguage: "en",
  isPartOf: {
    "@type": "WebSite",
    name: "Higsfield",
    url: BASE,
  },
  about: {
    "@type": "Thing",
    name: "AI Influencer Generation",
  },
};

export default function AIInfluencerStudioPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageSchema) }}
      />
      <ExploreClient />
    </>
  );
}
