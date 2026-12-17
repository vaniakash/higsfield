import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/footer/Footer";
import { BookOpen, Sparkles, ArrowRight, Layers, ScanFace, Video } from "lucide-react";

export const metadata: Metadata = {
  title: "AI Creator Guides & Comparisons | Higsfield",
  description:
    "Explore comprehensive guides, tool comparisons, and tutorials on AI influencer creation, AI video generation, face swapping, and media production with Higsfield.",
  alternates: {
    canonical: "https://higsfield.in/guides",
  },
  openGraph: {
    title: "AI Creator Guides & Comparisons | Higsfield",
    description:
      "Explore comprehensive guides, tool comparisons, and tutorials on AI influencer creation and media production with Higsfield.",
    url: "https://higsfield.in/guides",
    siteName: "Higsfield",
    type: "website",
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="min-h-screen bg-[#070A12] text-slate-200">
      <header className="relative border-b border-white/10 bg-gradient-to-b from-[#0B0F1E] via-[#0E152E] to-[#070A12] pt-14 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold mb-6">
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>Higsfield Knowledge Hub</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            AI Guides & Platform Comparisons
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            In-depth comparisons, step-by-step guides, and practical advice to help you build virtual influencers,
            generate cinematic AI media, and choose the right AI creation tools.
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-6">
          {/* Featured Comparison Guide */}
          <Link
            href="/guides/eromify-vs-fanique"
            className="group block p-6 sm:p-8 rounded-3xl bg-[#0F1424] border border-white/10 hover:border-blue-500/40 transition-all shadow-xl hover:shadow-blue-900/20"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold uppercase tracking-wider">
                Featured Guide · 2026
              </span>
              <span className="text-xs text-slate-500">• 6 min read</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white group-hover:text-blue-400 transition-colors mb-3">
              Eromify Alternative 2026: Higsfield vs Eromify Compared
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Looking for an Eromify alternative in 2026? A side-by-side comparison of Higsfield and Eromify covering AI
              image generation, video workflows, face swapping, character consistency, pricing, and commercial usage.
            </p>
            <div className="flex items-center gap-2 text-sm font-bold text-blue-400 group-hover:gap-3 transition-all">
              <span>Read comparison guide</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
