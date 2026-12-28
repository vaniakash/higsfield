"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight, BookOpen, ChevronDown, Download, Images, Layers, LoaderCircle,
  Plus, Search, Sparkles, WandSparkles, X, ZoomIn,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { ImageGenPayModal } from "@/components/ImageGenPayModal";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { IMAGE_GENERATION_COST } from "@/lib/image-generation-cost";
import { FILTERS, MODELS, SIZES, TEMPLATES } from "./image-presets";
import styles from "./TextToImage.module.css";

type Ratio = keyof typeof SIZES;
type Result = { url: string; prompt: string; model: string; ratio: Ratio };
const draftKey = "fanique:image-draft";
const loginPath = "/login?callbackUrl=/tools/creator/text-to-image";

function PromptGuide() {
  return (
    <Dialog>
      <DialogTrigger className={styles.guide}><BookOpen size={17} /> Prompt guide</DialogTrigger>
      <DialogContent className="max-h-[85dvh] w-[92vw] overflow-y-auto rounded-2xl border-0 bg-white p-7">
        <DialogTitle className="text-2xl tracking-tight">Writing an image prompt</DialogTitle>
        <DialogDescription className="text-base leading-relaxed text-slate-600">
          Start with a subject and a setting. Add how the scene is lit, then choose a camera angle or an art style.
        </DialogDescription>
        <p className="rounded-xl bg-violet-50 p-4 text-sm leading-relaxed text-violet-950">
          A red coupe speeding across desert dunes at sunset, dust glowing in the backlight, wide shot on 35 mm film.
        </p>
        <p className="text-sm leading-relaxed">Use the negative prompt for things to avoid, such as text or motion blur. Choose 9:16 for a phone screen or 16:9 for a wide frame.</p>
        <p className="text-sm leading-relaxed">Select an inspiration below to load its prompt. You can edit it before generating.</p>
      </DialogContent>
    </Dialog>
  );
}

function ResultCard({ image }: { image: Result }) {
  const extension = image.url.startsWith("data:image/png") ? "png" : image.url.startsWith("data:image/webp") ? "webp" : "jpg";
  return (
    <div className={styles.result}>
      <Dialog>
        <DialogTrigger aria-label="Enlarge result" className="relative mx-auto block">
          <Image src={image.url} alt={image.prompt} {...SIZES[image.ratio]} unoptimized
            className="max-h-[45vh] w-auto rounded-xl object-contain" />
          <ZoomIn className="absolute top-3 right-3 rounded-full bg-black/60 p-2 text-white" size={38} />
        </DialogTrigger>
        <DialogContent className="w-fit max-w-[96vw] rounded-2xl border-0 bg-white p-3 pt-12">
          <DialogTitle className="sr-only">Generated image</DialogTitle>
          <DialogDescription className="sr-only">{image.prompt}</DialogDescription>
          <Image src={image.url} alt={image.prompt} {...SIZES[image.ratio]} unoptimized
            className="max-h-[80dvh] w-auto max-w-[88vw] rounded-lg object-contain" />
        </DialogContent>
      </Dialog>
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 text-sm">
        <span>{image.model} · {image.ratio}</span>
        <a href={image.url} download={`fanique-image.${extension}`} className={styles.guide}>
          <Download size={17} /> Download
        </a>
      </div>
    </div>
  );
}

export default function TextToImageClient() {
  const params = useSearchParams();
  const requestedModel = MODELS.find(model => model.id === params.get("model"));
  const [prompt, setPrompt] = useState("");
  const [negative, setNegative] = useState("");
  const [showNegative, setShowNegative] = useState(false);
  const [model, setModel] = useState(requestedModel?.id ?? "gpt-image-2");
  const [ratio, setRatio] = useState<Ratio>("1:1");
  const [tab, setTab] = useState<"library" | "task">("library");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const { status } = useSession();
  const router = useRouter();
  const selected = MODELS.find(m => m.id === model) ?? MODELS[0];

  useEffect(() => {
    if (params.get("upgrade") !== "true" || status === "loading") return;
    if (status === "authenticated") setPayOpen(true);
    else router.replace(loginPath + "%3Fupgrade%3Dtrue");
  }, [params, router, status]);

  // Restore the draft once after sign-in. Never submit it automatically.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(draftKey);
      if (!saved) return;
      sessionStorage.removeItem(draftKey);
      const draft = JSON.parse(saved);
      if (typeof draft.prompt === "string" && typeof draft.negative === "string"
        && Object.hasOwn(SIZES, draft.ratio) && MODELS.some(m => m.id === draft.model)) {
        setPrompt(draft.prompt);
        setNegative(draft.negative);
        setShowNegative(Boolean(draft.negative));
        setModel(draft.model);
        setRatio(draft.ratio);
      }
    } catch { /* Storage can be unavailable in private browsing. */ }
  }, []);

  function signIn() {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ prompt, model, ratio, negative: showNegative ? negative : "" }));
    } catch { /* Login still works without storage. */ }
    router.push(loginPath);
  }

  async function generate() {
    if (pending || status === "loading") return;
    if (!prompt.trim()) {
      setError("Enter a prompt or choose an image from Inspiration.");
      input.current?.focus();
      return;
    }
    if (status !== "authenticated") return signIn();
    setPending(true);
    setError("");
    setTab("task");
    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(), model,
          negativePrompt: showNegative ? negative.trim() : "",
          ...SIZES[ratio],
        }),
      });
      if (response.status === 401) return signIn();
      const data = await response.json();
      if (data.code === "INSUFFICIENT_CREDITS") setPayOpen(true);
      if (!response.ok || !data.image) throw new Error(data.error || "Image generation failed. Try again.");
      setResult({ url: data.image, prompt, model: selected.label, ratio });
      window.dispatchEvent(new Event("credits_updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image generation failed. Try again.");
      setTab("library");
    } finally {
      setPending(false);
    }
  }

  const templates = TEMPLATES.filter(t =>
    (filter === "All" || t.tags.includes(filter)) &&
    [t.name, t.prompt, ...t.tags].join(" ").toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className={styles.page}>
      <div className={styles.workspace}>
        <div className={styles.heading}>
          <h1>AI Image Generator</h1>
          <PromptGuide />
        </div>
        <section className={styles.composer} aria-label="Create an image">
          <div className={styles.promptTop}>
            <label htmlFor="image-prompt"><WandSparkles size={19} /> Prompt</label>
            <button onClick={() => setShowNegative(!showNegative)} aria-expanded={showNegative}>
              {showNegative ? <X size={16} /> : <Plus size={16} />} Negative prompt
            </button>
          </div>
          <textarea id="image-prompt" ref={input} placeholder="Describe the image you want to create…"
            value={prompt} onChange={e => { setPrompt(e.target.value); setError(""); }} />
          {showNegative && (
            <textarea className={styles.negative} aria-label="Negative prompt" value={negative}
              onChange={e => setNegative(e.target.value)} placeholder="Describe what to leave out, such as text or reflections…" />
          )}
          <div className={styles.toolbar}>
            <label className={styles.model}>
              <Image src={selected.logo} width={24} height={24} alt="" />
              <select aria-label="Image model" value={model} onChange={e => setModel(e.target.value)}>
                {MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
              <ChevronDown size={16} />
            </label>
            <div className={styles.sizes} role="group" aria-label="Aspect ratio">
              {(Object.keys(SIZES) as Ratio[]).map(key => {
                const { width, height } = SIZES[key];
                return (
                  <button key={key} aria-pressed={key === ratio} onClick={() => setRatio(key)}
                    title={`${width} × ${height}`}>
                    <span style={{ width: width / 64, height: height / 64 }} />{key}
                  </button>
                );
              })}
            </div>
            <button className={styles.generate} onClick={generate} disabled={pending || status === "loading"}>
              {pending ? <><LoaderCircle size={18} className="animate-spin" /> Generating…</> :
                <><Sparkles size={18} /> Generate <span>{IMAGE_GENERATION_COST} credits</span></>}
            </button>
          </div>
          {error && <p role="alert" className="pt-3 text-sm text-red-700">{error}</p>}
        </section>

        <div className={styles.tabs}>
          <button aria-pressed={tab === "library"} onClick={() => setTab("library")}>
            <Images size={18} /> Inspiration
          </button>
          <button aria-pressed={tab === "task"} onClick={() => setTab("task")}>
            {pending ? <LoaderCircle size={18} className="animate-spin" /> : <Layers size={18} />} Latest task
          </button>
          <Link href={status === "authenticated" ? "/galary" : "/login?callbackUrl=/galary"}>
            My gallery <ArrowUpRight size={16} />
          </Link>
        </div>
        {tab === "library" ? (
          <section aria-label="Prompt library">
            <div className={styles.filters}>
              <div>
                {FILTERS.map(tag => (
                  <button key={tag} aria-pressed={tag === filter} onClick={() => setFilter(tag)}>{tag}</button>
                ))}
              </div>
              <label>
                <Search size={16} />
                <input type="search" placeholder="Search prompts" aria-label="Search prompts"
                  value={search} onChange={e => setSearch(e.target.value)} />
              </label>
            </div>
            <div className={styles.cards}>
              {templates.map(t => (
                <button key={t.id} aria-label={`Use prompt for ${t.name}`} onClick={() => {
                  setPrompt(t.prompt);
                  setError("");
                  input.current?.focus({ preventScroll: true });
                  input.current?.setSelectionRange(0, 0);
                  window.scrollTo({ top: 0 });
                }}>
                  <Image src={t.thumb} alt="" fill sizes="(max-width: 600px) 46vw, (max-width: 900px) 30vw, (max-width: 1199px) 23vw, 252px" />
                  <span>{t.name}<ArrowUpRight size={18} /></span>
                </button>
              ))}
            </div>
            {!templates.length && (
              <div className={styles.empty}>
                No prompts match this search.
                <button onClick={() => { setSearch(""); setFilter("All"); }}>Clear filters</button>
              </div>
            )}
          </section>
        ) : pending ? (
          <div role="status" className={styles.empty}><LoaderCircle className="animate-spin" /> Generating your image…</div>
        ) : result ? <ResultCard image={result} /> : (
          <div className={styles.empty}>Your next image will appear here.<button onClick={() => setTab("library")}>Browse inspiration</button></div>
        )}
      </div>
      <ImageGenPayModal isOpen={payOpen} mode="payment" onClose={() => setPayOpen(false)}
        onSuccess={() => { setPayOpen(false); window.dispatchEvent(new Event("credits_updated")); }} />
    </div>
  );
}
