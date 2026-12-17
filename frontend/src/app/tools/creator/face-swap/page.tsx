import { Metadata } from "next";
import { Suspense } from "react";
import FaceSwapClient from "@/components/tools/FaceSwapClient";

const BASE = "https://higsfield.in";
const PAGE_URL = `${BASE}/tools/creator/face-swap`;
const OG_IMAGE = `${BASE}/face_swap/Hero.webp`;

export const metadata: Metadata = {
  title: "AI Face Swap Online Free — Swap Faces in Photos | Higsfield",
  description:
    "Free AI face swap tool. Upload your original photo and a face reference, then generate a photorealistic face swap in seconds. No watermarks. Powered by GPT Image — Pollinations.AI.",
  keywords:
    "ai face swap, face swap online free, ai face swap online, swap faces in photos, face swap generator, ai photo face swap, face swap tool, face swap app, online face swap, photo face swap ai, free face swap, ai face changer, face replace ai",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "AI Face Swap Online Free — Swap Faces in Photos | Higsfield",
    description:
      "Upload two photos and let AI swap faces with photorealistic precision. Creative photo edits, memes, portraits — all in a few clicks. No watermarks.",
    url: PAGE_URL,
    type: "website",
    siteName: "Higsfield",
    images: [
      {
        url: OG_IMAGE,
        width: 1456,
        height: 816,
        alt: "AI face swap online showing original and face-swapped portrait",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Face Swap Online Free | Higsfield",
    description:
      "Upload two photos and swap faces with photorealistic AI in seconds. No watermarks. Try it free on Higsfield.",
    images: [OG_IMAGE],
  },
};

// ── Page-level JSON-LD structured data ──────────────────────────────────────
const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${PAGE_URL}#webpage`,
  url: PAGE_URL,
  name: "AI Face Swap Online Free — Swap Faces in Photos",
  description:
    "Free AI face swap tool. Upload your original photo and a face reference, then generate a photorealistic face swap in seconds.",
  isPartOf: { "@id": `${BASE}/#website` },
  publisher: { "@id": `${BASE}/#organization` },
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE },
      { "@type": "ListItem", position: 2, name: "Creator Tools", item: `${BASE}/tools/creator` },
      { "@type": "ListItem", position: 3, name: "AI Face Swap", item: PAGE_URL },
    ],
  },
};

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Swap Faces Online with AI",
  description:
    "Use the Higsfield AI face swap tool to replace a face in any photo with another face in four simple steps.",
  image: { "@type": "ImageObject", url: `${BASE}/face_swap/Use_aI.webp` },
  totalTime: "PT2M",
  tool: [{ "@type": "HowToTool", name: "Higsfield AI Face Swap Tool" }],
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Upload Your Original Image",
      text: "Choose the photo you want to edit. This image provides the body, pose, clothing and background for the final result.",
      image: { "@type": "ImageObject", url: `${BASE}/face_swap/Use_aI.webp` },
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Upload the Face Photo",
      text: "Select a clear photo containing the face you want to use. Good lighting and a visible face give the best output.",
      image: { "@type": "ImageObject", url: `${BASE}/face_swap/Use_aI.webp` },
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Generate Your Face Swap",
      text: "Click the generate button and let the AI process both images. This typically takes 30 to 90 seconds.",
      image: { "@type": "ImageObject", url: `${BASE}/face_swap/Use_aI.webp` },
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Preview and Download",
      text: "Review the result and download the final face-swapped image to your device.",
      image: { "@type": "ImageObject", url: `${BASE}/face_swap/Use_aI.webp` },
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is an AI face swap?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI face swap is an image-editing technique that replaces a person's face in a photo with another face using artificial intelligence. The system analyzes facial features, position, angle and surrounding image to create a transformed result.",
      },
    },
    {
      "@type": "Question",
      name: "How do I swap faces online?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Upload your original photo, upload the face photo you want to use, click Generate, then preview and download the result. The entire process takes under two minutes.",
      },
    },
    {
      "@type": "Question",
      name: "Which photos work best for face swapping?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Clear images with visible facial features, good lighting, minimal obstruction, and sufficient resolution produce the best results. Similar lighting and face angles between both images also help.",
      },
    },
    {
      "@type": "Question",
      name: "How many credits does an AI face swap cost?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Each face swap generation costs 1 credit on Higsfield. You can purchase additional credit packs from the billing section at any time.",
      },
    },
    {
      "@type": "Question",
      name: "Are AI face swap results always realistic?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Results depend on the input images and the AI model. Differences in face angle, lighting conditions, or image quality can affect the output quality.",
      },
    },
    {
      "@type": "Question",
      name: "Is it safe to upload photos to the face swap tool?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Images are transmitted securely and processed for generation. Your results are saved to your personal gallery. Check our privacy policy for full details on data retention and deletion options.",
      },
    },
  ],
};

export default function FaceSwapPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-slate-950">
            <div className="animate-pulse text-slate-500 text-sm">Loading face swap tool…</div>
          </div>
        }
      >
        <FaceSwapClient />
      </Suspense>
    </>
  );
}

