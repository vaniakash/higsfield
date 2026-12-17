import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Footer } from "@/components/footer/Footer";
import ImageStudioClient from "./ImageStudioClient";
import { GalleryPromptButton } from "./GalleryPromptButton";
import {
  Sparkles,
  ShieldCheck,
  Zap,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowRight,
  Layers,
  Sliders,
  Maximize2,
  Video,
  Download,
  Image as ImageIcon,
  Wand2,
  Palette,
  Camera,
  Cpu,
  Lock,
  ChevronDown,
} from "lucide-react";

export const metadata: Metadata = {
  title: "AI Image Studio – Create Images from Text",
  description:
    "Create AI-generated images with Higsfield. Explore creative styles, customize prompts, and generate original visuals with flexible image-generation options.",
  keywords:
    "AI image studio, text to image, AI portraits, digital illustration, AI art styles, Higsfield",
  alternates: {
    canonical: "https://higsfield.in/ai-image-studio",
  },
  openGraph: {
    title: "AI Image Studio – Create Images from Text | Higsfield",
    description:
      "Create AI-generated images with Higsfield. Explore creative styles, customize prompts, and generate original visuals with flexible image-generation options.",
    url: "https://higsfield.in/ai-image-studio",
    siteName: "Higsfield",
    type: "website",
    images: [
      {
        url: "https://higsfield.in/image7.webp",
        width: 1462,
        height: 1076,
        alt: "AI Image Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Image Studio – Create Images from Text | Higsfield",
    description:
      "Create AI-generated images with Higsfield. Explore creative styles, customize prompts, and generate original visuals with flexible image-generation options.",
    images: ["https://higsfield.in/image7.webp"],
  },
};

const FAQ_ITEMS = [
  {
    q: "How do I change the style of an image?",
    a: "Choose a style preset, then describe the lighting and colors you want. Try the same scene in natural light and in a cinematic style to compare the results.",
  },
  {
    q: "Is Higsfield's AI image generator free to use?",
    a: "Yes! Higsfield provides free starter credits upon signing up so you can test and explore the image studio without a credit card. For creators with high-volume needs, budget-friendly credit packs and Pro plans provide ultra-high resolution, priority GPU queues, and motion video features.",
  },
  {
    q: "Can I use the images generated on Higsfield commercially?",
    a: "Yes. All images you create with Higsfield are completely yours. You retain full commercial and personal usage rights to monetize, publish, or use them across client campaigns, merchandise, social media channels, and advertising without any copyright royalties or mandatory brand attribution.",
  },
  {
    q: "Do I need an account to generate an image?",
    a: "You can explore styles, inspect prompt examples, and preview generator settings without signing up. To generate and save high-resolution images, a free Higsfield account is required. This ensures your generated visual assets are securely archived to your private cloud gallery, your free credits are protected, and the platform remains protected against automated spam bots.",
  },
  {
    q: "What image quality and resolutions does Higsfield support?",
    a: "Higsfield delivers native high-definition images up to 1024x1024 (and tailored aspect ratios like 1024x576 or 816x1020) powered by premier diffusion architectures such as FLUX Schnell, GPT Image 1.5, Wan 2.7, and Qwen Image Plus. Outputs feature razor-sharp eye clarity, realistic skin pores, accurate textile draping, and zero forced watermarks.",
  },
  {
    q: "Can I turn my generated images into videos?",
    a: "Yes! If you are searching for a free AI video generator or video animation tool, Higsfield seamlessly bridges still images to motion. You can import any generated image directly into our Kling Video and Wan motion engines to produce cinematic 1080p video clips with physics-accurate movement and fluid camera pans.",
  },
  {
    q: "What are the content guidelines?",
    a: "Follow our Acceptable Use Policy. Higsfield prohibits illegal content, non-consensual imagery, child exploitation, hate speech, and violent extremism.",
  },
];

const GALLERY_EXAMPLES = [
  {
    title: "Cinematic High-Fashion Editorial",
    prompt: "Photorealistic 85mm portrait of an avant-garde fashion model in metallic sculpted couture, wet hair aesthetic, studio chiaroscuro lighting, sharp eye focus, 8K, Vogue editorial style",
    model: "FLUX Schnell",
    ratio: "4:5 (Portrait)",
    style: "Haute Couture",
    image: "/featured/featured.webp",
  },
  {
    title: "Cyberpunk Street Alchemist",
    prompt: "Cyberpunk street vendor in neon-lit Tokyo back alley, volumetric rain mist, glowing holographic signs, cybernetic eye augmentations, hyperdetailed reflections on wet concrete",
    model: "GPT Image 1.5",
    ratio: "16:9 (Cinematic)",
    style: "Cyberpunk Neon",
    image: "/featured/featuredb.webp",
  },
  {
    title: "Ethereal Golden Hour Portrait",
    prompt: "Natural portrait of a woman bathed in warm sunset golden hour light, genuine skin texture with freckles, windblown auburn hair, shallow depth of field, 35mm analog lens aesthetic",
    model: "Wan 2.7 Image",
    ratio: "1:1 (Square)",
    style: "Photorealistic",
    image: "/featured/featuredc.webp",
  },
  {
    title: "Surreal Modernist Architecture & Fashion",
    prompt: "Editorial full-body shot of a model walking across brutalist minimalist concrete architecture, dramatic geometric shadows, monochrome palette with vibrant red accents, hyperrealistic",
    model: "FLUX Schnell",
    ratio: "4:5 (Portrait)",
    style: "Natural Light",
    image: "/featured/featuredd.webp",
  },
  {
    title: "Dark Fantasy Sorceress",
    prompt: "Dark fantasy concept art of an ethereal sorceress with glowing celestial runes, midnight gothic cathedral, swirling volumetric fog, intricate silver jewelry, cinematic lighting",
    model: "Qwen Image Plus",
    ratio: "9:16 (Story)",
    style: "Dark Fantasy",
    image: "/featured/featurede.webp",
  },
  {
    title: "Moody 35mm Analog Lifestyle",
    prompt: "Candid lifestyle photography of young creators collaborating in a sunlit loft studio, vintage grain, soft natural rim lighting, muted film tones, authentic warmth, 8K",
    model: "FLUX Schnell",
    ratio: "3:2 (Photography)",
    style: "Cinematic Film",
    image: "/featured/featuredf.webp",
  },
];

export default function ImageStudioPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-violet-600 selection:text-white">

      {/* ── 1. HERO SECTION ───────────────────────────────────────────────────── */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 overflow-hidden">
        {/* Ambient background glows */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-violet-600/20 via-indigo-600/10 to-transparent blur-[120px]" />
          <div className="absolute top-48 left-10 w-72 h-72 bg-blue-600/10 rounded-full blur-[100px]" />
          <div className="absolute top-64 right-10 w-72 h-72 bg-purple-600/10 rounded-full blur-[100px]" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center mb-10">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-xs text-slate-400 mb-6">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <Link href="/tools/creator" className="hover:text-white transition-colors">Creator Toolkit</Link>
            <span>/</span>
            <span className="text-violet-400 font-medium">AI Image Studio</span>
          </nav>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-600/15 border border-violet-500/30 text-violet-300 text-xs sm:text-sm font-bold mb-6 backdrop-blur-md shadow-lg shadow-violet-500/10">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>Higsfield</span>
            <span className="bg-gradient-to-r from-rose-500 to-violet-500 text-white text-[10px] px-2 py-0.5 rounded-full uppercase font-black">
              Image Studio
            </span>
          </div>

          {/* H1 Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight text-white mb-6 leading-[1.08]">
            Turn Text into{" "}
            <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
              Images
            </span>
          </h1>

          {/* Subtitle / Introductory Text with Primary Keyword and User Copy */}
          <p className="max-w-3xl mx-auto text-base sm:text-lg md:text-xl text-slate-300 leading-relaxed font-normal mb-8">
            Describe a scene, choose a style, and generate a set of images to compare. Try a studio portrait, a watercolor landscape, or a neon city at night.
          </p>

          {/* Quick value badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-400 mb-8">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Style Presets
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Up to 4K Resolution
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Batch Generation Ready
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Zero Watermarks
            </span>
          </div>
        </div>

        {/* Live Interactive Generator Studio */}
        <ImageStudioClient />
      </section>


      {/* ── 2. FEATURE SHOWCASE ────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 border-t border-slate-800/80 bg-slate-900/40">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Studio Features
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mt-3 mb-4">
              Shape the Look of Your Image
            </h2>
            <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
              Choose a style, set the aspect ratio, and compare variations of your prompt.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1: Style presets */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-violet-500/40 transition-all hover:shadow-xl hover:shadow-violet-500/5 group">
              <div className="w-12 h-12 rounded-2xl bg-violet-600/20 text-violet-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Palette className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2.5">Style Presets</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                Start with a preset, then use your prompt to adjust the mood, lighting, and composition.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" />
                  Cinematic lighting and vivid colors
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" />
                  Photorealistic human skin and natural textures
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-400" />
                  Avant-garde fashion and dark fantasy realms
                </li>
              </ul>
            </div>

            {/* Feature 2: Up to 4K Resolution */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 transition-all hover:shadow-xl hover:shadow-indigo-500/5 group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Maximize2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2.5">Stunning Visuals Up to 4K</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                Generate stunning visuals up to 4K resolution across multiple native aspect ratios without distortion. Download clean, watermark-free images ready for social feeds or high-res prints.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                  <strong>Up to 4K Clarity</strong>: Razor-sharp details &amp; lighting
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                  <strong>9:16 &amp; 4:5</strong>: Mobile stories &amp; Instagram feed
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                  <strong>16:9 &amp; 3:2</strong>: Widescreen &amp; photography prints
                </li>
              </ul>
            </div>

            {/* Feature 3: Batch Generation */}
            <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/40 transition-all hover:shadow-xl hover:shadow-blue-500/5 group">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Sliders className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2.5">Batch Generation &amp; Controls</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                Create multiple images with batch generation workflows. Fine-tune outputs with negative prompts, deterministic seed numbers for consistent characters, and prompt enhancement.
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                  Batch generation for rapid concept scaling
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                  Deterministic seeds for character consistency
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                  Zero forced watermarks on every export
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>


      {/* ── 3. HOW IT WORKS ────────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Intuitive 3-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-3 mb-4">
              How to Use AI Image Studio
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              From creative concept to ultra-sharp visual in under 10 seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="relative p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col items-start">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-black text-xl flex items-center justify-center mb-6 shadow-lg shadow-violet-600/30">
                1
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Enter a Prompt</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Describe your subject, setting, lighting, and camera angle. A few details can change the whole scene.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col items-start">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white font-black text-xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-600/30">
                2
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Choose Settings</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Select your preferred neural model (FLUX, GPT Image, Wan, Qwen), target aspect ratio, and artistic style preset. Add negative prompts or lock seeds if desired.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col items-start">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-600 text-white font-black text-xl flex items-center justify-center mb-6 shadow-lg shadow-blue-600/30">
                3
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Generate an Image</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Click Generate. In seconds, your clean, high-resolution visual renders without watermarks. Download in full resolution or seamlessly animate with our video tools.
              </p>
            </div>
          </div>
        </div>
      </section>


      {/* ── 4. EXAMPLES GALLERY ────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 bg-slate-900/40 border-t border-slate-800/80">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
                Actual Generated Visuals
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mt-2">
                Examples Gallery &amp; Creative Prompts
              </h2>
              <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-xl">
                Explore real outputs created with Higsfield. Click &ldquo;Use This Prompt&rdquo; on any example to instantly load it into the generator studio.
              </p>
            </div>
            <a
              href="#generator-studio"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 text-xs font-bold transition-all shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              Open Generator Studio
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {GALLERY_EXAMPLES.map((item, idx) => (
              <div
                key={idx}
                className="group rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden hover:border-violet-500/40 transition-all duration-300 hover:shadow-2xl flex flex-col"
              >
                {/* Image container */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-950">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/60 border border-white/20 backdrop-blur-md text-white">
                      {item.model}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-600/80 text-white">
                      {item.style}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="text-[11px] font-mono text-slate-300 bg-slate-950/70 px-2 py-0.5 rounded-md border border-slate-800">
                      {item.ratio}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white mb-2 group-hover:text-violet-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-slate-400 text-xs leading-relaxed line-clamp-3 mb-4 font-mono bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
                      &ldquo;{item.prompt}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-medium">Ready to test</span>
                    <GalleryPromptButton prompt={item.prompt} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ── 5. PRICING AND LIMITS ──────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Clear &amp; Transparent Credits
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mt-3 mb-4">
              Pricing and Limits
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              Test our <strong>ai image generator free</strong> with starter credits. When you need high volumes or commercial scaling, simple credit packs keep you in total control.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Free Starter */}
            <div className="p-7 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Free Starter Tier</span>
                <div className="mt-3 mb-2 flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-black text-white">Free</span>
                  <span className="text-xs text-slate-400">/ on signup</span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed mb-6">
                  Perfect for experimenting with prompts, testing uninhibited styles, and exploring models.
                </p>

                <ul className="space-y-3 text-xs text-slate-300 mb-8">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Free starter generation credits</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Zero watermarks on every image</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Standard inference queue</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Access to FLUX &amp; GPT Image models</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/tools/creator"
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold text-center transition-colors"
              >
                Claim Free Credits
              </Link>
            </div>

            {/* Creator Pack - Popular */}
            <div className="p-7 rounded-3xl bg-gradient-to-b from-violet-950/80 to-slate-900 border-2 border-violet-500 shadow-2xl shadow-violet-500/20 relative flex flex-col justify-between">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-violet-600 text-white text-[10px] font-black uppercase tracking-wider shadow-md">
                Most Popular
              </div>

              <div>
                <span className="text-xs font-bold text-violet-300 uppercase tracking-wider">Creator Credit Pack</span>
                <div className="mt-3 mb-2 flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-black text-white">₹499</span>
                  <span className="text-xs text-slate-300">/ ~4,000 Credits</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed mb-6">
                  Tailored for content creators, designers, and brands building daily media content.
                </p>

                <ul className="space-y-3 text-xs text-slate-200 mb-8">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Up to 40+ high-res image generations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Priority high-speed GPU queues</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Commercial licensing included</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Video generation tool unlocked</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/pricing"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-black text-center shadow-lg shadow-violet-600/30 transition-all hover:scale-[1.02]"
              >
                Get Creator Pack
              </Link>
            </div>

            {/* Pro & Enterprise */}
            <div className="p-7 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Pro High-Volume</span>
                <div className="mt-3 mb-2 flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-black text-white">₹1,999</span>
                  <span className="text-xs text-slate-400">/ 30,000 Credits</span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed mb-6">
                  For studios, marketing agencies, and high-frequency virtual influencer creators.
                </p>

                <ul className="space-y-3 text-xs text-slate-300 mb-8">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>300+ full-resolution image renders</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Full Kling &amp; Wan motion video access</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Dedicated VIP generation pipeline</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Batch generation &amp; API access</span>
                  </li>
                </ul>
              </div>

              <Link
                href="/pricing"
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold text-center transition-colors"
              >
                View All Plans
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* ── 6. COMPARISON SECTION ─────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 bg-slate-900/40 border-t border-slate-800/80">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Why Creators Switch
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mt-3 mb-4">
              Compare Image Generation Features
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              Compare style controls, output formats, and usage options.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-slate-800 bg-slate-950/70 shadow-xl">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80">
                  <th className="py-4 px-6 text-slate-300 font-bold">Feature / Capability</th>
                  <th className="py-4 px-6 text-violet-400 font-black bg-violet-950/30 border-x border-violet-500/20">
                    Higsfield Image Studio
                  </th>
                  <th className="py-4 px-6 text-slate-400 font-semibold">Standard AI Generators</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                <tr>
                  <td className="py-4 px-6 font-medium">Style controls</td>
                  <td className="py-4 px-6 font-bold text-emerald-400 bg-violet-950/20 border-x border-violet-500/20 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Style presets and custom prompts
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Varies by platform
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium">Forced Watermarks</td>
                  <td className="py-4 px-6 font-bold text-emerald-400 bg-violet-950/20 border-x border-violet-500/20">
                    None (100% clean outputs)
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Visible corner branding or logos
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium">Aspect Ratio Diversity</td>
                  <td className="py-4 px-6 font-bold text-emerald-400 bg-violet-950/20 border-x border-violet-500/20">
                    Native 1:1, 4:5, 9:16, 16:9, 3:2
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Often restricted to 1:1 square
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium">Commercial Usage Rights</td>
                  <td className="py-4 px-6 font-bold text-emerald-400 bg-violet-950/20 border-x border-violet-500/20">
                    Full commercial ownership
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Restricted or paid license required
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium">Direct Video Generation Workflow</td>
                  <td className="py-4 px-6 font-bold text-emerald-400 bg-violet-950/20 border-x border-violet-500/20">
                    One-click image-to-video (Kling/Wan)
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Separate disconnected service
                  </td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-medium">Transparent Credit Pricing</td>
                  <td className="py-4 px-6 font-bold text-emerald-400 bg-violet-950/20 border-x border-violet-500/20">
                    Free credits on signup + simple packs
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Expensive recurring monthly locks
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>


      {/* ── 7. SEPARATE INTENT: FREE AI VIDEO GENERATOR CROSS-LINK ───────────── */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-rose-950/40 via-purple-950/40 to-slate-900 border border-rose-500/30 p-8 sm:p-12 relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold mb-3 border border-rose-500/30">
                <Video className="w-3.5 h-3.5" />
                Dedicated Motion Studio
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
                Looking for a Free AI Video Generator?
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Transform any still visual created with AI Image Studio into a cinematic 1080p video clip. Animate character expressions, camera angles, and atmospheric motion with Kling Video and Wan 2.7.
              </p>
            </div>

            <Link
              href="/tools/creator/kling-video"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-violet-600 hover:from-rose-500 hover:to-violet-500 text-white font-bold text-sm shadow-xl shadow-rose-600/20 transition-all hover:scale-105 shrink-0"
            >
              <span>Explore AI Video Generator</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>


      {/* ── 8. FAQ SECTION ─────────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 bg-slate-900/40 border-t border-slate-800/80">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Frequently Asked Questions
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mt-3 mb-4">
              Everything You Need to Know
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              Learn about styles, account requirements, and image resolution.
            </p>
          </div>

          <div className="space-y-4">
            {FAQ_ITEMS.map((faq, i) => (
              <details
                key={i}
                className="group bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm hover:border-slate-700 transition-all [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="text-base sm:text-lg font-bold text-white flex items-center justify-between gap-4 cursor-pointer list-none">
                  <div className="flex items-start gap-3">
                    <span className="text-violet-400 mt-0.5 font-mono text-sm">0{i + 1}.</span>
                    <span>{faq.q}</span>
                  </div>
                  <span className="transition-transform duration-300 group-open:rotate-180 flex-shrink-0 text-slate-400">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </summary>
                <p className="text-slate-400 leading-relaxed pl-8 mt-4 text-sm animate-in fade-in duration-300">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>


      {/* ── 9. CTA FINAL SECTION ───────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 text-center border-t border-slate-800/80">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-black text-white mb-6">
            Create Your First Image
          </h2>
          <p className="text-slate-400 text-base sm:text-lg mb-8 leading-relaxed">
            Start with a short prompt and try a few styles to find the right look.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#generator-studio"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-black text-base shadow-xl shadow-violet-600/30 transition-all hover:scale-105"
            >
              Start Generating Free
            </a>
            <Link
              href="/tools/creator"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-bold text-base transition-colors"
            >
              Explore All Creator Tools
            </Link>
          </div>
        </div>
      </section>

      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebApplication",
                "@id": "https://higsfield.in/ai-image-studio#app",
                "name": "AI Image Studio",
                "alternateName": "AI Image Generator",
                "url": "https://higsfield.in/ai-image-studio",
                "applicationCategory": "MultimediaApplication",
                "operatingSystem": "All",
                "offers": {
                  "@type": "Offer",
                  "price": "0",
                  "priceCurrency": "USD",
                  "description": "Free starter tier with credits on signup"
                },
                "featureList": [
                  "Photography and illustration presets",
                  "Cinematic lighting and vivid colors",
                  "Up to 4K resolution visuals",
                  "Batch generation workflows",
                  "Zero forced watermarks",
                  "Commercial usage license"
                ],
                "description": "Generate portraits, illustrations, and cinematic scenes from text with style presets and batch generation."
              },
              {
                "@type": "BreadcrumbList",
                "@id": "https://higsfield.in/ai-image-studio#breadcrumb",
                "itemListElement": [
                  {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "Home",
                    "item": "https://higsfield.in/"
                  },
                  {
                    "@type": "ListItem",
                    "position": 2,
                    "name": "Creator Tools",
                    "item": "https://higsfield.in/tools/creator"
                  },
                  {
                    "@type": "ListItem",
                    "position": 3,
                    "name": "AI Image Generator",
                    "item": "https://higsfield.in/ai-image-studio"
                  }
                ]
              },
              {
                "@type": "FAQPage",
                "@id": "https://higsfield.in/ai-image-studio#faq",
                "mainEntity": FAQ_ITEMS.map((item) => ({
                  "@type": "Question",
                  "name": item.q,
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": item.a
                  }
                }))
              }
            ]
          }),
        }}
      />

      <Footer />
    </div>
  );
}
