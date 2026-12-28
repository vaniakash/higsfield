"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Plus, Video, WandSparkles, UserRound, Clapperboard } from "lucide-react";
import { HigsfieldLogo } from "@/components/HigsfieldLogo";
import { useAnalytics } from "@/lib/useAnalytics";
import { McpNavbar } from "@/components/mcp/McpNavbar";
import { HomeHero, ModelBar } from "./HomeHero";
import { Countdown, WinterAnimation } from "./pricing/NewYearBanner";
import styles from "./home.module.css";

const tools = [
  {
    title: "AI Image Generator",
    description: "Describe a scene and choose a model to create a photo or illustration.",
    image: "/home/image.webp",
    href: "/tools/creator/text-to-image",
  },
  {
    title: "AI Video Generator",
    description: "Turn a still image into a short film with camera moves you direct.",
    image: "/home/video.webp",
    href: "/tools/creator/kling-video",
  },
  {
    title: "AI Influencer Generator",
    description: "Create a character you can bring back for every shoot.",
    image: "/home/influencer.webp",
    href: "/tools/creator/ai-influencer",
  },
  {
    title: "AI Image Editor",
    description: "Change the lighting, swap a background, or try a new style with a prompt.",
    image: "/image8.webp",
    href: "/tools/creator/image-editor",
  },
  {
    title: "Motion Control",
    description: "Use a reference video to choreograph your character’s movements.",
    image: "/image.webp",
    href: "/tools/creator/motion-control",
  },
  {
    title: "FLUX Studio",
    description: "Create detailed portraits and landscapes with FLUX 2 Pro.",
    image: "/image4.webp",
    href: "/eros",
  },
];

const shortcuts = [
  { name: "Kling Video", text: "Animate a still image", href: tools[1].href, icon: Video },
  { name: "GPT Image", text: "Create images from prompts", href: "/tools/creator/gpt-image", logo: "/model_logo/gpt.png" },
  { name: "AI Image Editor", text: "Retouch and restyle photos", href: tools[3].href, icon: WandSparkles },
  { name: "Motion Control", text: "Copy motion from a video", href: tools[4].href, icon: Clapperboard },
  { name: "Higsfield MCP for Claude", text: "Create directly inside Claude", href: "/mcp?client=claude", logo: "/claude-color.webp" },
  { name: "AI Influencer", text: "Design a consistent character", href: tools[2].href, icon: UserRound },
];

const questions = [
  ["What can I make with Higsfield?", "You can design virtual influencers, create photos from text, edit your own images, and animate them as short videos. Start in the creator studio to choose a tool."],
  ["How do I keep a character consistent?", "Save your character as an avatar and use the same reference photos across shoots. Then change the outfit, location, or lighting in your prompt."],
  ["Can I turn a photo into a video?", "Yes. Open the AI Video Generator, upload your photo, and describe how you want the subject or camera to move. For a specific movement, use Motion Control with a reference clip."],
  ["Which AI model should I use?", "Try GPT Image or Seedream for still images, FLUX for detailed portraits, and Kling to animate an image. The image generator lets you switch models and compare results."],
  ["How do credits work?", "Generations use credits based on the tool and model you choose. You can check your balance in the account menu and compare the available credit packages on the pricing page."],
  ["Where can I find my creations?", "Sign in and open My Gallery from the More menu to revisit your saved work."],
];

const footerGroups = [
  ["Create", [
    ["Creator Studio", "/tools/creator"], ["AI Image Studio", "/ai-image-studio"],
    ["AI Video Generator", "/tools/creator/kling-video"], ["Motion Control", "/tools/creator/motion-control"],
    ["Image Editor", "/tools/creator/image-editor"], ["Face Swap", "/tools/creator/face-swap"],
  ]],
  ["AI Influencers", [
    ["Influencer Generator", "/ai-influencer-generator"], ["Free Generator", "/free-ai-influencer-generator"],
    ["Virtual Influencer", "/virtual-influencer-creator"], ["Realistic Influencer", "/realistic-ai-influencer-generator"],
    ["Influencer Maker", "/ai-influencer-maker"], ["Fashion", "/ai-fashion-influencer-generator"],
    ["Fitness", "/ai-fitness-influencer-generator"], ["Instagram", "/ai-instagram-influencer-generator"],
    ["Female Influencer", "/ai-female-influencer-generator"], ["Male Influencer", "/ai-male-influencer-generator"],
  ]],
  ["Higsfield", [
    ["About", "/about"], ["Pricing", "/pricing"], ["Blog", "/blog"], ["Guides", "/guides"],
    ["MCP", "/mcp"], ["Help Center", "/help"], ["Instagram", "https://www.instagram.com/fanique.in/"],
  ]],
  ["Legal & Safety", [
    ["Terms of Service", "/terms"], ["Privacy Policy", "/privacy"], ["Cookie Policy", "/cookie-policy"],
    ["Acceptable Use", "/acceptable-use"], ["Content Guidelines", "/content-guidelines"], ["AI Safety", "/ai-safety"],
    ["Copyright", "/copyright"], ["Report Abuse", "/report-abuse"], ["Grievance Redressal", "/grievance-redressal"],
  ]],
] as const;

function HomeFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <div className={styles.footerGrid}>
          <div>
            <Link href="/"><HigsfieldLogo className="w-36 invert" /></Link>
            <p className="mt-4 max-w-52">One studio for AI images, videos, and virtual creators.</p>
          </div>
          {footerGroups.map(([label, links]) => (
            <div key={label}>
              <h3>{label}</h3>
              {links.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}
            </div>
          ))}
        </div>
        <p className="border-t border-white/10 py-6">© {new Date().getFullYear()} Higsfield. All rights reserved.</p>
      </div>
    </footer>
  );
}

type Plan = { isPro: boolean; mcpAccess: boolean; credits: number };

export default function HomePage() {
  const { data: session } = useSession();
  const [plan, setPlan] = useState<Plan>();
  const { trackEvent } = useAnalytics("homepage");
  useEffect(() => {
    if (!session?.user) return;
    const controller = new AbortController();
    fetch("/api/user/sync-pro", { signal: controller.signal })
      .then(response => response.json())
      .then(setPlan)
      .catch(() => {});
    return () => controller.abort();
  }, [session]);

  return (
    <div className={styles.home}>
      <McpNavbar />
      <main>
        <HomeHero onStart={() => trackEvent("cta_click", "watch_reel")} />
        <section className={styles.discovery} aria-label="Plans and featured tools">
          <div className={styles.deal}>
            <div aria-hidden="true" className={styles.gifts}><i/><i/><i/><i/></div>
            <WinterAnimation home />
            <Link href="/pricing" onClick={() => trackEvent("cta_click", "pricing_offer")}>
              <Countdown compact />
              <h2>New Year sale<strong>50% off credit packs</strong></h2>
              <p>One-time payments. Credits never expire.</p>
              <b>View plans from ₹249</b>
            </Link>
          </div>
          <div className={styles.shortcuts}>
            {shortcuts.map(({name, text, href, icon: Icon, logo}) => (
              <Link key={href} href={href} onClick={() => trackEvent("cta_click", name)}>
                <span>{Icon ? <Icon size={19}/> : <Image src={logo} width={19} height={19} alt=""/>}</span>
                <small>New</small>
                <h3>{name}</h3>
                <p>{text}</p>
              </Link>
            ))}
          </div>
        </section>
        <div className={styles.content}>
          <section className={styles.tools} id="tools">
            <div className={styles.sectionTitle}>
              <h2>AI creative tools</h2>
              <Link href="/tools/creator" onClick={() => trackEvent("cta_click", "explore_tools")}>
                Explore all tools <ArrowRight size={18} />
              </Link>
            </div>
            <div className={styles.grid}>
              {tools.map(tool => {
                const locked = tool.href === "/eros" && !plan?.mcpAccess;
                return (
                  <Link key={tool.title} className={styles.tool} href={locked ? "/pricing" : tool.href}
                    onClick={() => trackEvent("cta_click", tool.href === "/eros" ? "eros_hero_card" : tool.title)}>
                    <div><Image src={tool.image} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 960px) 46vw, 32vw" /></div>
                    <h3>{tool.title}<ArrowUpRight /></h3>
                    <p>{tool.description} {locked && <span>View plans</span>}</p>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className={styles.integration}>
            <div>
              <Image src="/claude-color.webp" alt="" width={48} height={48} />
              <h2>Create inside Claude</h2>
              <p>Connect Higsfield to Claude with MCP. Describe a scene in chat and get images or video back in the same conversation.</p>
              <div className="flex flex-wrap items-center gap-6">
                <Link href={plan?.isPro ? "/mcp-keys" : "/pricing"} className={styles.primary}>
                  Connect Claude <ArrowRight size={17} />
                </Link>
                <Link href="/mcp" className="text-sm font-semibold hover:underline">How it works</Link>
              </div>
            </div>
            <div className={styles.example} aria-hidden="true">
              <Image src="/image3.webp" alt="" fill sizes="(max-width: 760px) 90vw, 45vw" />
              <span>“A musician playing piano under a sea of blue lights”</span>
            </div>
          </section>

          <section className={styles.faq}>
            <div>
              <h2>Frequently asked<br /> questions</h2>
              <Link href="/help">Visit the help center <ArrowRight size={17} /></Link>
            </div>
            <div>
              {questions.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}<Plus size={21} /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: questions.map(([name, text]) => ({
                "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
              })),
            }) }} />
          </section>
        </div>
        <ModelBar />
        <section className={styles.outro}>
          <h2>What will you create?</h2>
          <Link href="/tools/creator" className={styles.start} onClick={() => trackEvent("cta_click", "start_creating")}>Start creating <ArrowRight size={19} /></Link>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
