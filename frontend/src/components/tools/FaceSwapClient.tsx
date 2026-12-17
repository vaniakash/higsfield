"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import {
  Wand2,
  Download,
  RefreshCw,
  Sparkles,
  ZoomIn,
  X,
  Clock,
  AlertCircle,
  ImagePlus,
  Trash2,
  ChevronRight,
  Info,
  ShieldCheck,
  Upload,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { ImageGenPayModal } from "@/components/ImageGenPayModal";
import Link from "next/link";

interface SwapResult {
  id: string;
  url: string;
  timestamp: Date;
}

const TIPS = [
  "Use clear, front-facing photos for best results",
  "Similar lighting between both images improves blending",
  "High-resolution source images produce sharper swaps",
  "Avoid sunglasses, masks, or heavy occlusion",
  "Similar face angles give the most natural output",
];

const HOW_TO_STEPS = [
  {
    num: 1,
    title: "Upload Original Image",
    desc: "Choose the photo you want to edit. This image provides the body, pose, clothing and background for the final result.",
  },
  {
    num: 2,
    title: "Upload Face Image",
    desc: "Select a clear photo containing the face you want to use. Good lighting and a visible face give the best output.",
  },
  {
    num: 3,
    title: "Generate Face Swap",
    desc: "Click the generate button and let AI process both images. This typically takes 30–90 seconds.",
  },
  {
    num: 4,
    title: "Preview and Download",
    desc: "Review the result. If you are happy with it, download the final image to your device.",
  },
];

export default function FaceSwapClient() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [originalDims, setOriginalDims] = useState<{ w: number; h: number } | null>(null);

  const [faceFile, setFaceFile] = useState<File | null>(null);
  const [facePreview, setFacePreview] = useState<string | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<SwapResult | null>(null);
  const [history, setHistory] = useState<SwapResult[]>([]);
  const [lightboxImage, setLightboxImage] = useState<SwapResult | null>(null);
  const [payModal, setPayModal] = useState<{ open: boolean; mode: "login" | "payment" }>({
    open: false,
    mode: "payment",
  });
  const [credits, setCredits] = useState<number | null>(null);
  const [activeTip, setActiveTip] = useState(0);

  const originalInputRef = useRef<HTMLInputElement>(null);
  const faceInputRef = useRef<HTMLInputElement>(null);
  const toolRef = useRef<HTMLDivElement>(null);
  const { status } = useSession();

  useEffect(() => {
    const t = setInterval(() => setActiveTip((p) => (p + 1) % TIPS.length), 3500);
    return () => clearInterval(t);
  }, []);

  const fetchCredits = useCallback(async () => {
    if (status !== "authenticated") return;
    try {
      const res = await fetch("/api/user/credits");
      if (res.ok) {
        const data = await res.json();
        setCredits(data.credits);
      }
    } catch (err) {
      console.error("Failed to fetch credits", err);
    }
  }, [status]);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = (e) => resolve(e.target?.result as string);
      r.onerror = reject;
      r.readAsDataURL(file);
    });

  const handleOriginalUpload = useCallback(async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    setOriginalFile(file);
    setOriginalPreview(dataUrl);
    const img = new window.Image();
    img.onload = () => setOriginalDims({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = dataUrl;
  }, []);

  const handleFaceUpload = useCallback(async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    setFaceFile(file);
    setFacePreview(dataUrl);
  }, []);

  const clearOriginal = () => {
    setOriginalFile(null);
    setOriginalPreview(null);
    setOriginalDims(null);
    if (originalInputRef.current) originalInputRef.current.value = "";
  };

  const clearFace = () => {
    setFaceFile(null);
    setFacePreview(null);
    if (faceInputRef.current) faceInputRef.current.value = "";
  };

  const handleGenerate = async () => {
    if (isGenerating) return;
    if (!originalPreview || !facePreview) {
      setError("Please upload both images before generating.");
      return;
    }
    if (status !== "authenticated") {
      window.location.href = "/login";
      return;
    }
    if (credits !== null && credits <= 0) {
      setPayModal({ open: true, mode: "payment" });
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const body = {
        originalImage: originalPreview,
        faceImage: facePreview,
        width: originalDims?.w ?? 1024,
        height: originalDims?.h ?? 1024,
      };

      const res = await fetch("/api/face-swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "INSUFFICIENT_CREDITS") {
          setPayModal({ open: true, mode: "payment" });
          throw new Error("Insufficient credits. Please purchase a pack to continue.");
        }
        throw new Error(data.error || "Failed to generate face swap.");
      }
      if (!data.image) throw new Error("Failed to generate face swap.");

      setCredits((prev) => (prev !== null ? Math.max(0, prev - 1) : null));

      const result: SwapResult = {
        id: Date.now().toString(),
        url: data.image,
        timestamp: new Date(),
      };
      setCurrentResult(result);
      setHistory((prev) => [result, ...prev].slice(0, 8));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = (img: SwapResult) => {
    const link = document.createElement("a");
    link.href = img.url;
    link.download = `face-swap-${img.id}.png`;
    link.click();
  };

  const canGenerate = !isGenerating && !!originalPreview && !!facePreview;

  return (
    <>
      <div className="min-h-screen bg-slate-950">

        {/* ══════════════════════════════════════════════════════════════════
            HERO — split layout: text+CTA left | image right (LCP, priority)
        ══════════════════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden bg-slate-950 border-b border-white/5">
          {/* Background glow */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-0 top-0 h-full w-1/2 bg-gradient-to-r from-violet-900/20 to-transparent" />
            <div className="absolute right-0 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-violet-600/10 blur-[100px]" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid min-h-[520px] items-center gap-8 py-16 lg:grid-cols-2 lg:gap-12 lg:py-20">

              {/* Left — Text & CTA */}
              <div className="flex flex-col items-start gap-6">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
                  <Link href="/" className="hover:text-slate-300 transition-colors">Dashboard</Link>
                  <ChevronRight className="h-3 w-3" />
                  <Link href="/tools/creator" className="hover:text-slate-300 transition-colors">Creator Tools</Link>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-slate-400">AI Face Swap</span>
                </nav>

                <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-semibold text-violet-300">
                  <Sparkles className="h-3 w-3" />
                  Powered by GPT Image · Pollinations.AI
                </div>

                <h1 className="text-5xl font-black leading-[1.1] tracking-tight text-white md:text-6xl">
                  AI Face Swap{" "}
                  <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                    Online
                  </span>
                </h1>

                <p className="max-w-lg text-lg text-slate-400 leading-relaxed">
                  Upload two photos and swap faces with photorealistic AI precision. Create portraits, memes, and creative edits — results saved to your gallery.
                </p>

                {/* Feature pills */}
                <div className="flex flex-wrap gap-3">
                  {[
                    { icon: <Zap className="h-3.5 w-3.5" />, label: "Fast Results" },
                    { icon: <CheckCircle2 className="h-3.5 w-3.5" />, label: "No Watermark" },
                    { icon: <Sparkles className="h-3.5 w-3.5" />, label: "High Quality" },
                    { icon: <ShieldCheck className="h-3.5 w-3.5" />, label: "Saved to Gallery" },
                  ].map(({ icon, label }) => (
                    <span key={label} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300">
                      <span className="text-violet-400">{icon}</span>
                      {label}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <button
                  onClick={() => toolRef.current?.scrollIntoView({ behavior: "smooth" })}
                  className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-8 py-4 text-base font-black text-white shadow-2xl shadow-violet-500/30 transition-all duration-300 hover:scale-[1.03] hover:shadow-violet-500/50"
                >
                  <span className="relative flex items-center gap-2">
                    <Wand2 className="h-5 w-5 transition-transform group-hover:rotate-12" />
                    Try Face Swap Free
                  </span>
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                </button>

                {status === "authenticated" && credits !== null && (
                  <div className="flex items-center gap-2 rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-2.5 text-sm font-bold text-white">
                    <span className="text-violet-400">⚡</span>
                    <span>{credits.toLocaleString()} credits available</span>
                    <button
                      onClick={() => setPayModal({ open: true, mode: "payment" })}
                      className="ml-1 rounded bg-white/10 px-2 py-0.5 text-xs transition hover:bg-white/20"
                    >
                      Buy More
                    </button>
                  </div>
                )}
              </div>

              {/* Right — Hero image (LCP, no lazy load) */}
              <div className="relative flex items-center justify-center">
                <div className="relative w-full max-w-xl overflow-hidden rounded-3xl shadow-2xl shadow-violet-900/40 ring-1 ring-white/10">
                  <Image
                    src="/face_swap/Hero.webp"
                    alt="AI face swap online showing original and face-swapped portrait"
                    width={1456}
                    height={816}
                    className="w-full object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </div>
                {/* Decorative glow behind */}
                <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-tr from-violet-600/10 via-transparent to-fuchsia-600/10 blur-2xl" />
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            TOOL — Upload + Generate + Result
        ══════════════════════════════════════════════════════════════════ */}
        <section ref={toolRef} id="face-swap-tool" className="border-b border-white/5 bg-gradient-to-b from-slate-950 to-slate-900 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-black text-white md:text-4xl">Swap Faces Now</h2>
              <p className="mt-2 text-slate-400">Upload both images below and generate your face swap in seconds</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
              {/* LEFT — Uploads */}
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">

                  {/* Original photo */}
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/20 text-xs font-black text-violet-300">1</span>
                      <label className="text-sm font-bold text-slate-300">Original Photo</label>
                    </div>
                    <p className="mb-3 text-xs text-slate-500">Body, pose & background are kept from this image.</p>

                    {originalPreview ? (
                      <div className="relative overflow-hidden rounded-xl border border-violet-500/30">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={originalPreview} alt="Original" className="max-h-52 w-full bg-black/30 object-contain" />
                        {originalDims && (
                          <div className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 backdrop-blur-sm">
                            {originalDims.w} × {originalDims.h}
                          </div>
                        )}
                        <button onClick={clearOriginal} className="absolute right-2 top-2 flex items-center gap-1 rounded-lg bg-red-500/80 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-red-500">
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    ) : (
                      <label
                        htmlFor="original-upload"
                        className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-violet-500/30 bg-violet-500/5 p-8 text-center transition hover:border-violet-500/60 hover:bg-violet-500/10"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleOriginalUpload(f); }}
                      >
                        <Upload className="h-7 w-7 text-violet-400" />
                        <div>
                          <p className="text-sm font-semibold text-violet-300">Click or drag to upload</p>
                          <p className="mt-1 text-xs text-slate-500">PNG, JPG, WEBP · max 20 MB</p>
                        </div>
                        <input id="original-upload" ref={originalInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleOriginalUpload(f); }} />
                      </label>
                    )}
                  </div>

                  {/* Face photo */}
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-fuchsia-500/20 text-xs font-black text-fuchsia-300">2</span>
                      <label className="text-sm font-bold text-slate-300">Face Photo</label>
                    </div>
                    <p className="mb-3 text-xs text-slate-500">This face will be transplanted onto the original image.</p>

                    {facePreview ? (
                      <div className="relative overflow-hidden rounded-xl border border-fuchsia-500/30">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={facePreview} alt="Face" className="max-h-52 w-full bg-black/30 object-contain" />
                        <button onClick={clearFace} className="absolute right-2 top-2 flex items-center gap-1 rounded-lg bg-red-500/80 px-2 py-1 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-red-500">
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    ) : (
                      <label
                        htmlFor="face-upload"
                        className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-fuchsia-500/30 bg-fuchsia-500/5 p-8 text-center transition hover:border-fuchsia-500/60 hover:bg-fuchsia-500/10"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFaceUpload(f); }}
                      >
                        <ImagePlus className="h-7 w-7 text-fuchsia-400" />
                        <div>
                          <p className="text-sm font-semibold text-fuchsia-300">Click or drag to upload</p>
                          <p className="mt-1 text-xs text-slate-500">PNG, JPG, WEBP · max 20 MB</p>
                        </div>
                        <input id="face-upload" ref={faceInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFaceUpload(f); }} />
                      </label>
                    )}
                  </div>
                </div>

                {/* Rotating tip */}
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <p className="text-xs text-amber-300">
                    <span className="font-bold">Tip: </span>{TIPS[activeTip]}
                  </p>
                </div>

                {/* Privacy */}
                <div className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/3 p-4">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Only upload images you own or have permission to edit. Do not create deceptive, harassing, or non-consensual imagery.
                    Uploaded images are processed by our AI provider and results are saved to your gallery.
                  </p>
                </div>
              </div>

              {/* RIGHT — Output */}
              <div className="space-y-5">
                {/* Progress */}
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                  <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                    <span>Progress</span>
                    <span className="font-bold text-violet-400">{[originalPreview, facePreview].filter(Boolean).length} / 2 uploaded</span>
                  </div>
                  <div className="flex gap-2">
                    {[
                      { label: "Original", done: !!originalPreview },
                      { label: "Face", done: !!facePreview },
                      { label: "Generate", done: !!currentResult },
                      { label: "Download", done: false },
                    ].map((s, i) => (
                      <div key={i} className="flex-1 text-center">
                        <div className={cn("mx-auto mb-1.5 h-1.5 rounded-full transition-all duration-500", s.done ? "bg-violet-500" : "bg-white/10")} />
                        <span className={cn("text-[10px] font-medium", s.done ? "text-violet-400" : "text-slate-600")}>{s.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Generate button */}
                <button
                  id="face-swap-generate-btn"
                  onClick={handleGenerate}
                  disabled={!canGenerate}
                  className={cn(
                    "group relative w-full overflow-hidden rounded-2xl py-5 text-base font-black transition-all duration-300",
                    canGenerate
                      ? "bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-xl shadow-violet-500/30 hover:scale-[1.01] hover:shadow-violet-500/50"
                      : "cursor-not-allowed bg-white/5 text-slate-600"
                  )}
                >
                  {isGenerating ? (
                    <span className="flex items-center justify-center gap-3">
                      <RefreshCw className="h-5 w-5 animate-spin" />
                      Swapping Faces… Please wait
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-3">
                      <Wand2 className="h-5 w-5 transition-transform group-hover:rotate-12" />
                      Swap Faces Now
                      <Sparkles className="h-4 w-4 opacity-70" />
                    </span>
                  )}
                  {canGenerate && !isGenerating && (
                    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  )}
                </button>

                {/* Model badge */}
                <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 px-4 py-3">
                  <span className="text-lg">✨</span>
                  <div>
                    <p className="text-xs font-bold text-slate-300">
                      GPT Image Large
                      <span className="ml-2 rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-300">Pollinations.AI</span>
                    </p>
                    <p className="text-xs text-slate-500">Photorealistic face blending · 1 credit per swap</p>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                {/* Spinner */}
                {isGenerating && !currentResult && (
                  <div className="flex aspect-square items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                    <div className="space-y-5 text-center">
                      <div className="relative mx-auto h-20 w-20">
                        <div className="h-20 w-20 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />
                        <div className="absolute inset-3 animate-spin rounded-full border-4 border-fuchsia-500/20 border-t-fuchsia-500 [animation-direction:reverse] [animation-duration:0.6s]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-300">AI is blending faces…</p>
                        <p className="mt-1 text-xs text-slate-500">This may take 30–90 s. Please don&apos;t close the tab.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Result */}
                {currentResult && !isGenerating && (
                  <div className="group relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-violet-900/20">
                    <Image src={currentResult.url} alt="Face swap result" width={1024} height={1024} className="w-full object-cover" unoptimized />
                    <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/80 via-transparent to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="text-xs text-white/60">Face Swap Result</span>
                      <div className="flex gap-2">
                        <button onClick={() => setLightboxImage(currentResult)} className="rounded-lg bg-white/20 p-2 text-white backdrop-blur-sm transition hover:bg-white/30">
                          <ZoomIn className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDownload(currentResult)} className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-sm font-bold text-white transition hover:bg-violet-500">
                          <Download className="h-4 w-4" /> Download
                        </button>
                      </div>
                    </div>
                    <div className="absolute right-3 top-3">
                      <span className="rounded-lg bg-black/60 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm">FACE SWAP</span>
                    </div>
                  </div>
                )}

                {/* Empty state */}
                {!currentResult && !isGenerating && (
                  <div className="flex aspect-square flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] text-center">
                    <div className="relative">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                        <Wand2 className="h-10 w-10 text-violet-400" />
                      </div>
                    </div>
                    <div>
                      <p className="font-bold text-slate-300">Your swapped photo appears here</p>
                      <p className="mt-1 text-sm text-slate-500">Upload both images, then click Generate</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* History */}
            {history.length > 1 && (
              <div className="mt-14">
                <div className="mb-5 flex items-center gap-3">
                  <Clock className="h-5 w-5 text-slate-400" />
                  <h3 className="text-xl font-black text-white">Recent Swaps</h3>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-slate-400">{history.length}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {history.map((img) => (
                    <div key={img.id} className="group relative cursor-pointer overflow-hidden rounded-xl border border-white/10" onClick={() => setLightboxImage(img)}>
                      <Image src={img.url} alt="Face swap" width={400} height={400} className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105" unoptimized />
                      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                        <span className="rounded bg-violet-500/70 px-1.5 py-0.5 text-[10px] font-bold text-white">FACE SWAP</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            BEFORE & AFTER EXAMPLES
        ══════════════════════════════════════════════════════════════════ */}
        <section className="border-b border-white/5 bg-slate-950 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-black text-white md:text-4xl">
                AI Face Swap{" "}
                <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Examples</span>
              </h2>
              <p className="mt-3 text-slate-400">
                See how easy it is to swap faces in photos — upload two images and create realistic results in seconds.
              </p>
            </div>
            <div className="overflow-hidden rounded-3xl shadow-2xl shadow-violet-900/20 ring-1 ring-white/10">
              <Image
                src="/face_swap/Before-and-after.webp"
                alt="AI face swap examples showing portrait, group photo, meme, and character transformations"
                width={1536}
                height={816}
                className="w-full object-cover"
                sizes="(max-width: 768px) 100vw, 90vw"
              />
            </div>
            {/* Crawlable sub-labels for SEO + a11y */}
            <div className="mt-8 grid grid-cols-2 gap-4 text-center sm:grid-cols-5">
              {["Portrait Face Swap", "Multiple Face Swap", "Celebrity Face Swap", "Meme Face Swap", "Swap with Movie Roles"].map((label) => (
                <div key={label} className="rounded-xl border border-white/5 bg-white/3 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-300">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            HOW IT WORKS
        ══════════════════════════════════════════════════════════════════ */}
        <section className="border-b border-white/5 bg-gradient-to-b from-slate-950 to-slate-900 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-black text-white md:text-4xl">
                How to Use{" "}
                <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">AI Face Swap</span>
              </h2>
              <p className="mt-3 text-slate-400">Create perfect face swaps in just a few simple steps.</p>
            </div>

            {/* Infographic */}
            <div className="overflow-hidden rounded-3xl shadow-2xl shadow-violet-900/20 ring-1 ring-white/10">
              <Image
                src="/face_swap/Use_aI.webp"
                alt="How to use an AI face swap tool: upload original photo, upload face image, generate, and download"
                width={1456}
                height={816}
                className="w-full object-cover"
                sizes="(max-width: 768px) 100vw, 90vw"
              />
            </div>

            {/* Crawlable text steps — for search engines and screen readers */}
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_TO_STEPS.map((step) => (
                <div key={step.num} className="rounded-2xl border border-white/8 bg-white/5 p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-sm font-black text-white">
                      {step.num}
                    </span>
                    <h3 className="text-sm font-bold text-slate-200">{step.title}</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            USE CASES
        ══════════════════════════════════════════════════════════════════ */}
        <section className="border-b border-white/5 bg-slate-900 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-black text-white md:text-4xl">
                What You Can Do with{" "}
                <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">AI Face Swap</span>
              </h2>
              <p className="mt-3 text-slate-400">
                Explore creative possibilities — from group photos to memes, movie characters to original art.
              </p>
            </div>
            <div className="overflow-hidden rounded-3xl shadow-2xl shadow-violet-900/20 ring-1 ring-white/10">
              <Image
                src="/face_swap/AI_Face_Swap_Use.webp"
                alt="AI face swap use cases including group photos, portrait transformations, memes, and creative edits"
                width={1536}
                height={900}
                className="w-full object-cover"
                sizes="(max-width: 768px) 100vw, 90vw"
              />
            </div>

            {/* Crawlable use case grid */}
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: "Swap Head in Group Photos", desc: "Fix expressions in group photos or create fun visual effects with targeted face replacements." },
                { title: "Gender Swap", desc: "See yourself in a completely new look using AI gender transformation." },
                { title: "Meme Face Swap", desc: "Create funny memes by swapping faces with animals, cartoon characters, or anything you imagine." },
                { title: "Movie Character Swap", desc: "Place yourself into your favourite movie roles using AI face-blending technology." },
                { title: "Portrait Face Swap", desc: "Experiment with portrait images and create alternative versions of your photos." },
                { title: "Original Creative Edits", desc: "Swap faces with artworks, animals, or anything creative — results are saved to your gallery." },
              ].map(({ title, desc }) => (
                <div key={title} className="rounded-2xl border border-white/8 bg-white/5 p-5">
                  <h3 className="mb-2 text-sm font-bold text-slate-200">{title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            SEO — FAQ + Responsible Use
        ══════════════════════════════════════════════════════════════════ */}
        <section className="bg-slate-950 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
              {/* Responsible Use */}
              <div>
                <h2 className="mb-4 text-2xl font-black text-white">Privacy &amp; Responsible Use</h2>
                <p className="mb-4 text-sm text-slate-400 leading-relaxed">
                  Upload only images you own or have explicit permission to use. Do not create deceptive, harassing, or non-consensual imagery of other people. Avoid using generated face swaps to impersonate someone or mislead viewers.
                </p>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Uploaded images are processed by our AI provider and your results are saved to your personal gallery. Review our privacy policy for full data-retention details. You can request deletion of your gallery images at any time.
                </p>
              </div>

              {/* Tips */}
              <div>
                <h2 className="mb-4 text-2xl font-black text-white">Tips for Better Results</h2>
                <ul className="space-y-3">
                  {TIPS.map((tip, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-400">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* FAQ */}
            <div className="mt-16">
              <h2 className="mb-8 text-2xl font-black text-white">Frequently Asked Questions</h2>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {[
                  { q: "What is a face swap?", a: "A face swap replaces a face in one image with a face from another image using an AI model that analyzes and blends facial features, lighting, and skin tone." },
                  { q: "Which photos work best?", a: "Clear images with visible facial features, good lighting, minimal obstruction, and sufficient resolution produce the best results." },
                  { q: "How many credits does it cost?", a: "Each face swap generation costs 1 credit. You can purchase additional credit packs from the billing section at any time." },
                  { q: "Are results always realistic?", a: "Quality depends on input images and the AI model. Differences in face angle, lighting conditions, or image quality can affect the output." },
                  { q: "Can I use face swap on mobile?", a: "Yes. This tool is browser-based and works on compatible mobile devices that support file upload and image rendering." },
                  { q: "Is it safe to upload photos?", a: "Images are transmitted securely and processed for generation. Check our privacy policy for full details on data retention and deletion options." },
                ].map(({ q, a }, i) => (
                  <div key={i} className="rounded-2xl border border-white/5 bg-white/3 p-5">
                    <h3 className="mb-2 text-sm font-bold text-slate-200">{q}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Lightbox */}
        {lightboxImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-lg" onClick={() => setLightboxImage(null)}>
            <button className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20" onClick={() => setLightboxImage(null)}>
              <X className="h-5 w-5" />
            </button>
            <div className="relative max-h-[90vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <Image src={lightboxImage.url} alt="Face swap result" width={1024} height={1024} className="max-h-[80vh] rounded-2xl object-contain shadow-2xl" unoptimized />
              <div className="mt-4 flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-sm text-white/60">Face Swap Result</p>
                <button onClick={() => handleDownload(lightboxImage)} className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-violet-500">
                  <Download className="h-4 w-4" /> Download
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pay Modal */}
        <ImageGenPayModal
          isOpen={payModal.open}
          mode={payModal.mode}
          onClose={() => setPayModal({ ...payModal, open: false })}
          onSuccess={(creditsAdded) => {
            if (creditsAdded) setCredits((prev) => (prev ?? 0) + creditsAdded);
            setPayModal({ ...payModal, open: false });
            fetchCredits();
          }}
        />
      </div>
    </>
  );
}
