"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  Download,
  Copy,
  Check,
  RefreshCw,
  Maximize2,
  X,
  Sliders,
  ChevronDown,
  Layers,
  Wand2,
  ShieldAlert,
  Flame,
  ArrowRight,
  Eye,
  Info,
  Lock,
  Zap,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { ImageGenPayModal } from "@/components/ImageGenPayModal";

// ─── Preset Constants ─────────────────────────────────────────────────────────

export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  badge: string;
  desc: string;
}

export const MODELS: ModelOption[] = [
  {
    id: "flux",
    name: "FLUX Schnell",
    provider: "Black Forest Labs",
    badge: "Fast & Sharp",
    desc: "Ultra-fast text-to-image with incredible prompt fidelity and photorealism.",
  },
  {
    id: "gptimage-large",
    name: "GPT Image 1.5",
    provider: "OpenAI",
    badge: "Creative",
    desc: "Excels at rich visual nuances, complex compositions, and creative styling.",
  },
  {
    id: "wan-image",
    name: "Wan 2.7 Image",
    provider: "Multimodal",
    badge: "New",
    desc: "Next-gen vision model built for high-detail texture and cinematic lighting.",
  },
  {
    id: "qwen-image",
    name: "Qwen Image Plus",
    provider: "Alibaba",
    badge: "Vision",
    desc: "Advanced multimodal model with natural colors and balanced contrast.",
  },
  {
    id: "zimage",
    name: "Z-Image Turbo",
    provider: "Tongyi",
    badge: "Turbo",
    desc: "Lightweight, ultra-responsive engine for rapid concept generation.",
  },
];

export interface AspectRatioOption {
  id: string;
  label: string;
  ratio: string;
  width: number;
  height: number;
  useCase: string;
  iconWidth: number;
  iconHeight: number;
}

export const ASPECT_RATIOS: AspectRatioOption[] = [
  { id: "1-1", label: "Square (1:1)", ratio: "1:1", width: 1024, height: 1024, useCase: "Instagram / Profile", iconWidth: 20, iconHeight: 20 },
  { id: "4-5", label: "Portrait (4:5)", ratio: "4:5", width: 816, height: 1020, useCase: "Instagram Feed", iconWidth: 18, iconHeight: 22 },
  { id: "9-16", label: "Story / Reel (9:16)", ratio: "9:16", width: 576, height: 1024, useCase: "TikTok / Stories", iconWidth: 14, iconHeight: 24 },
  { id: "16-9", label: "Cinematic (16:9)", ratio: "16:9", width: 1024, height: 576, useCase: "YouTube / Desktop", iconWidth: 24, iconHeight: 14 },
  { id: "3-2", label: "Photography (3:2)", ratio: "3:2", width: 1024, height: 683, useCase: "Editorial Prints", iconWidth: 22, iconHeight: 16 },
];

export const STYLE_PRESETS = [
  { id: "raw", name: "Natural Light", promptSuffix: ", natural lighting, unedited, 8k resolution, authentic detail" },
  { id: "photorealistic", name: "Photorealistic", promptSuffix: ", 85mm portrait photography, soft studio rim lighting, sharp focus, hyperrealistic skin texture" },
  { id: "cinematic", name: "Cinematic Film", promptSuffix: ", 35mm film still, anamorphic lens, shallow depth of field, dramatic moody color grading" },
  { id: "cyberpunk", name: "Cyberpunk Neon", promptSuffix: ", cyberpunk aesthetic, vivid neon illumination, futuristic cityscape reflections, high octane render" },
  { id: "anime", name: "Anime / Manga", promptSuffix: ", Makoto Shinkai style, vibrant sky, expressive lighting, cel-shaded anime masterpiece" },
  { id: "haute-couture", name: "Haute Couture", promptSuffix: ", Vogue editorial fashion shoot, designer runway avant-garde apparel, luxury lighting, sharp studio backdrop" },
  { id: "dark-fantasy", name: "Dark Fantasy", promptSuffix: ", dark fantasy concept art, atmospheric volumetric fog, ethereal moonlight, intricate gothic details" },
];

export const INSPIRATION_PROMPTS = [
  "Photorealistic portrait of a confident woman in a metallic blazer, rooftop overlooking Manhattan at blue hour, 85mm lens, natural bokeh",
  "Futuristic cyberpunk street market with steam, holographic vendor signs, neon reflections on wet asphalt, cinematic lighting",
  "High-fashion editorial model with avant-garde floral headpiece, minimalist concrete backdrop, soft directional studio light, 8K",
  "Close-up photography of a majestic snow leopard perched on a Himalayan peak at sunrise, crisp fur texture, golden rim light",
  "A cozy dimly lit bookstore cafe filled with vintage books, glowing fairy lights, rain drizzling outside the window, warm atmosphere",
];

export default function ImageStudioClient() {
  const { status } = useSession();
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [selectedModel, setSelectedModel] = useState("flux");
  const [selectedRatio, setSelectedRatio] = useState<AspectRatioOption>(ASPECT_RATIOS[0]);
  const [selectedStyle, setSelectedStyle] = useState(STYLE_PRESETS[0]);
  const [enhancePrompt, setEnhancePrompt] = useState(true);
  const [seed, setSeed] = useState<number | "">("");

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Result state
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Credits & Modals
  const [credits, setCredits] = useState<number | null>(null);
  const [payModal, setPayModal] = useState<{ open: boolean; mode: "login" | "payment" }>({
    open: false,
    mode: "payment",
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Fetch credits when logged in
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

  // Listen for custom event from gallery or examples
  useEffect(() => {
    const handleSetPrompt = (e: CustomEvent<{ prompt: string; style?: string }>) => {
      if (e.detail?.prompt) {
        setPrompt(e.detail.prompt);
        textareaRef.current?.focus();
        window.scrollTo({ top: 350, behavior: "smooth" });
      }
    };
    window.addEventListener("fanique-use-prompt" as any, handleSetPrompt);
    return () => window.removeEventListener("fanique-use-prompt" as any, handleSetPrompt);
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    // Check auth status
    if (status !== "authenticated") {
      // If guest, show payment/login modal
      setPayModal({ open: true, mode: "login" });
      return;
    }

    if (credits !== null && credits <= 0) {
      setPayModal({ open: true, mode: "payment" });
      return;
    }

    await doGenerate();
  };

  const doGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    const fullPrompt = prompt.trim() + (selectedStyle.id !== "raw" ? selectedStyle.promptSuffix : "");
    const generatedSeed = seed !== "" ? Number(seed) : Math.floor(Math.random() * 2_000_000);

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: fullPrompt,
          negativePrompt: negativePrompt.trim(),
          model: selectedModel,
          width: selectedRatio.width,
          height: selectedRatio.height,
          enhance: enhancePrompt,
          seed: generatedSeed,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.code === "INSUFFICIENT_CREDITS") {
          setPayModal({ open: true, mode: "payment" });
          throw new Error("You need credits to generate images. Please choose a pack to continue.");
        }
        throw new Error(data.error || "Failed to generate image.");
      }

      if (!data.image) {
        throw new Error("No image data returned from generator.");
      }

      setGeneratedImageUrl(data.image);
      setCurrentPrompt(fullPrompt);
      setCredits((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Generation failed. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRandomPrompt = () => {
    const randomIndex = Math.floor(Math.random() * INSPIRATION_PROMPTS.length);
    setPrompt(INSPIRATION_PROMPTS[randomIndex]);
    textareaRef.current?.focus();
  };

  const handleCopyPrompt = () => {
    const textToCopy = currentPrompt || prompt;
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!generatedImageUrl) return;
    const link = document.createElement("a");
    link.href = generatedImageUrl;
    link.download = `fanique-studio-${Date.now()}.jpg`;
    link.click();
  };

  return (
    <>
      <div id="generator-studio" className="w-full max-w-5xl mx-auto">
        {/* Generator Container */}
        <div className="relative rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl overflow-hidden p-5 sm:p-8">
          {/* Subtle glowing ambient lighting */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 bg-violet-600/15 rounded-full blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/15 rounded-full blur-[100px]" />

          <div className="relative z-10 flex flex-col gap-6">

            {/* Top Bar: Model Selector & Credits / Auth status */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-violet-400" />
                  Engine:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {MODELS.map((m) => {
                    const isSelected = selectedModel === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedModel(m.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-violet-600 text-white shadow-lg shadow-violet-600/30 scale-105"
                            : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        <span>{m.name}</span>
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded-md font-black uppercase ${
                            isSelected ? "bg-white/20 text-white" : "bg-slate-700 text-slate-400"
                          }`}
                        >
                          {m.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status pill */}
              <div className="flex items-center gap-3">
                {status === "authenticated" ? (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-slate-400">Credits:</span>
                    <span className="font-black text-white">{credits !== null ? credits : "..."}</span>
                    <button
                      onClick={() => setPayModal({ open: true, mode: "payment" })}
                      className="ml-1 text-[11px] font-bold text-violet-400 hover:text-violet-300 underline"
                    >
                      Top up
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setPayModal({ open: true, mode: "login" })}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600/20 border border-violet-500/40 text-violet-300 text-xs font-bold hover:bg-violet-600/30 transition-all"
                  >
                    <Zap className="w-3.5 h-3.5 text-violet-400" />
                    Claim Free Credits
                  </button>
                )}
              </div>
            </div>

            {/* Prompt Input Box */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <label htmlFor="prompt-input" className="font-bold flex items-center gap-1.5 text-slate-200">
                  <Wand2 className="w-4 h-4 text-violet-400" />
                  Describe your image
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRandomPrompt}
                    className="text-slate-400 hover:text-violet-300 transition-colors flex items-center gap-1 text-[11px] font-medium"
                  >
                    <Sparkles className="w-3 h-3 text-violet-400" />
                    Surprise Me
                  </button>
                  {prompt && (
                    <button
                      type="button"
                      onClick={() => setPrompt("")}
                      className="text-slate-400 hover:text-rose-400 transition-colors text-[11px] font-medium"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="relative rounded-2xl bg-slate-950/80 border border-slate-700/80 focus-within:border-violet-500 transition-all shadow-inner">
                <textarea
                  id="prompt-input"
                  ref={textareaRef}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A lighthouse on a rocky coast at sunrise, soft watercolor brushstrokes and a pale gold sky"
                  rows={3}
                  className="w-full bg-transparent p-4 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none resize-none leading-relaxed"
                />

                <div className="flex items-center justify-between px-4 pb-3 pt-1 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-400">
                      Try adding a setting, lighting, or color palette.
                    </span>
                  </div>
                  <span className="text-[11px]">{prompt.length} characters</span>
                </div>
              </div>
            </div>

            {/* Quick Inspiration Prompt Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs hide-scrollbar" style={{ scrollbarWidth: "none" }}>
              <span className="text-slate-500 font-semibold shrink-0 text-[11px]">Quick Ideas:</span>
              {INSPIRATION_PROMPTS.map((insp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setPrompt(insp);
                    textareaRef.current?.focus();
                  }}
                  className="shrink-0 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-slate-600 text-slate-300 hover:text-white px-3 py-1 rounded-full text-xs transition-colors truncate max-w-xs"
                >
                  {insp.slice(0, 42)}...
                </button>
              ))}
            </div>

            {/* Controls Grid: Aspect Ratio & Creative Styles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Aspect Ratio Picker */}
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/80">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-violet-400" />
                    Aspect Ratio:
                  </span>
                  <span className="text-[11px] font-mono text-violet-400">{selectedRatio.ratio} &middot; {selectedRatio.width}x{selectedRatio.height}px</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {ASPECT_RATIOS.map((r) => {
                    const isSelected = selectedRatio.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedRatio(r)}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                          isSelected
                            ? "bg-violet-600/20 border-violet-500 text-white shadow-md shadow-violet-500/10"
                            : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                        }`}
                      >
                        <div
                          className={`mb-1.5 rounded-sm border ${
                            isSelected ? "border-violet-400 bg-violet-400/30" : "border-slate-600 bg-slate-700/30"
                          }`}
                          style={{ width: r.iconWidth, height: r.iconHeight }}
                        />
                        <span className="text-[10px] font-bold">{r.ratio}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Style Presets */}
              <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800/80">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                    Creative Style:
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">{selectedStyle.name}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-[88px] overflow-y-auto pr-1">
                  {STYLE_PRESETS.map((s) => {
                    const isSelected = selectedStyle.id === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedStyle(s)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                          isSelected
                            ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                            : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Advanced Settings Drawer */}
            <div className="border-t border-slate-800 pt-3">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center justify-between w-full text-xs font-bold text-slate-400 hover:text-slate-200 py-1 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-violet-400" />
                  Advanced Customization Options (Negative Prompt, Seed, AI Enhance)
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180 text-violet-400" : ""}`} />
              </button>

              {showAdvanced && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-950/60 border border-slate-800 animate-in fade-in duration-200">
                  {/* Negative Prompt */}
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="neg-prompt" className="text-xs font-bold text-slate-300">
                      Negative Prompt (Elements to avoid):
                    </label>
                    <input
                      id="neg-prompt"
                      type="text"
                      value={negativePrompt}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      placeholder="e.g. blurry, low quality, artifacts, watermark, extra fingers"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  {/* Seed and Enhance */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="seed-input" className="text-xs font-bold text-slate-300">
                        Seed (Optional for Reproducibility):
                      </label>
                      <button
                        type="button"
                        onClick={() => setSeed(Math.floor(Math.random() * 2_000_000))}
                        className="text-[10px] text-violet-400 hover:underline"
                      >
                        Randomize
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        id="seed-input"
                        type="number"
                        value={seed}
                        onChange={(e) => setSeed(e.target.value === "" ? "" : Number(e.target.value))}
                        placeholder="Random seed"
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                      />
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 font-medium shrink-0">
                        <input
                          type="checkbox"
                          checked={enhancePrompt}
                          onChange={(e) => setEnhancePrompt(e.target.checked)}
                          className="rounded border-slate-700 text-violet-600 focus:ring-violet-500 bg-slate-900 w-4 h-4"
                        />
                        AI Enhance
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-3 animate-in fade-in">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-rose-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Main Action Bar */}
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className={`w-full sm:flex-1 py-4 px-8 rounded-2xl font-black text-base flex items-center justify-center gap-2.5 transition-all shadow-xl ${
                  isGenerating || !prompt.trim()
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50"
                    : "bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white shadow-violet-600/30 hover:scale-[1.02] active:scale-[0.99] cursor-pointer"
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Generating image…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Generate Image</span>
                  </>
                )}
              </button>
            </div>

            {/* Result Preview Box */}
            {generatedImageUrl && (
              <div className="mt-6 p-4 rounded-3xl bg-slate-950/90 border border-violet-500/40 shadow-2xl animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Generated Visual &middot; Clean HD (No Watermark)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                      title="Copy prompt"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? "Copied" : "Copy Prompt"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsLightboxOpen(true)}
                      className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                      title="Zoom"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="px-4 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black flex items-center gap-1.5 transition-all shadow-md shadow-violet-600/30"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                {/* Image Display */}
                <div
                  className="relative rounded-2xl overflow-hidden bg-black/60 flex items-center justify-center max-h-[640px] cursor-pointer group"
                  onClick={() => setIsLightboxOpen(true)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={generatedImageUrl}
                    alt={currentPrompt || "Generated image"}
                    className="max-h-[640px] w-auto object-contain rounded-2xl transition-transform duration-300 group-hover:scale-[1.01]"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <div className="px-4 py-2 rounded-full bg-black/70 backdrop-blur-md text-white text-xs font-bold flex items-center gap-2">
                      <Maximize2 className="w-4 h-4" />
                      Click to expand
                    </div>
                  </div>
                </div>

                {/* Prompt Details */}
                <div className="mt-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
                  <p className="line-clamp-2 leading-relaxed">
                    <span className="font-bold text-violet-400">Prompt:</span> {currentPrompt}
                  </p>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isLightboxOpen && generatedImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            aria-label="Close preview"
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors z-10"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="max-w-5xl max-h-[90vh] flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={generatedImageUrl}
              alt="Fullscreen AI generation"
              className="max-h-[80vh] max-w-full object-contain rounded-2xl shadow-2xl"
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleDownload}
                className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg"
              >
                <Download className="w-4 h-4" />
                Download Original Resolution
              </button>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm flex items-center gap-2"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied" : "Copy Prompt"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment / Login Modal */}
      <ImageGenPayModal
        isOpen={payModal.open}
        mode={payModal.mode}
        onClose={() => setPayModal({ open: false, mode: "payment" })}
        onSuccess={() => {
          setPayModal({ open: false, mode: "payment" });
          fetchCredits();
        }}
      />
    </>
  );
}
