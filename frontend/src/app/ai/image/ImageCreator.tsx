"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Aperture, AtSign, Brain, ChevronDown, Download, Frame, ImagePlus, Layers, LayoutGrid, LoaderCircle, Maximize, Scan, Sparkles, X, Zap } from "lucide-react";
import { backgrounds, formats, imageCost, imageModels, levels, ratios, resolutions } from "@/lib/image-workspace";
import styles from "./image.module.css";

const inspiration = [
  ["/home/video.webp", "A red sports car speeding across desert dunes, glowing sunset behind distant mountains, cinematic 35mm film"],
  ["/home/afterglow.webp", "Low-angle fashion portrait with metallic sunglasses and purple neon reflections, glossy editorial lighting"],
  ["/home/influencer.webp", "Playful summer fashion portrait, bold red sweater, white sunglasses and blue sky, shot from below"],
  ["/featured/featuredb.webp", "A luminous blue jellyfish drifting in the deep ocean, beams of sunlight, detailed underwater photography"],
];

type Avatar = { clientId: string; baseImage: string; name: string };
type Photo = { cloudinaryUrl: string; prompt: string };

function Setting({ title, value, options, onChange, children }: {
  title: string; value: string; options: string[]; onChange: (value: string) => void; children: ReactNode;
}) {
  return <label className={styles.setting} title={title}>
    {children}{value}<ChevronDown size={12} />
    <select aria-label={title} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(item => <option key={item}>{item}</option>)}
    </select>
  </label>;
}

export default function ImageCreator() {
  const params = useSearchParams();
  const router = useRouter();
  const { status, data: session } = useSession();
  const model = imageModels.find(m => m.id === params.get("model")) ?? imageModels[0];
  const nano = model.id === "nano-banana-3";
  const [prompt, setPrompt] = useState("");
  const [ratio, setRatio] = useState("3:4");
  const [resolution, setResolution] = useState("1K");
  const [level, setLevel] = useState("Medium");
  const [background, setBackground] = useState("Auto");
  const [format, setFormat] = useState("PNG");
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [avatar, setAvatar] = useState<Avatar>();
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [history, setHistory] = useState<Photo[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [result, setResult] = useState<Photo>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [panel, setPanel] = useState<"avatar" | "confirm" | "credits">("confirm");
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const sending = useRef(false);
  const cost = imageCost(resolution);
  const actualFormat = !nano && format === "WebP" ? "PNG" : format;
  const login = "/login?callbackUrl=" + encodeURIComponent("/ai/image?model=" + model.id);

  useEffect(() => {
    if (!session?.user?.email) return;
    const controller = new AbortController();
    async function read(url: string) {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error();
      return res.json();
    }
    Promise.all([read("/api/user/avatars"), read("/api/influencer-gallery")])
      .then(([people, photos]) => {
        setAvatars(people.avatars);
        setHistory(photos.images);
      })
      .catch(() => { if (!controller.signal.aborted) setError("Could not load saved avatars or recent images."); });
    return () => controller.abort();
  }, [session?.user?.email]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function attach(photo?: File) {
    if (photo && photo.size > 4 * 1024 * 1024) return setError("Select a reference smaller than 4 MB.");
    setAvatar(undefined);
    setFile(photo);
    setPreview(photo ? URL.createObjectURL(photo) : "");
    setError("");
  }

  function open(next: typeof panel) {
    setPanel(next);
    modal.current?.showModal();
  }

  async function generate() {
    if (sending.current || !prompt.trim() || status !== "authenticated") return;
    modal.current?.close();
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      const settings = {
        studio: "image", mode: file || avatar ? "multiref" : "text2img", prompt: prompt.trim(),
        model: model.id, ratio, resolution, level, background: nano ? background : "Auto", format: actualFormat,
      };
      for (const [key, value] of Object.entries(settings)) form.set(key, value);
      if (file) form.set("ref1", file);
      if (avatar) form.set("avatarId", avatar.clientId);
      const res = await fetch("/api/influencer-generate", { method: "POST", body: form });
      if (res.status === 402) return open("credits");
      const data = await res.json();
      if (!res.ok || !data.image) throw new Error(data.error || "Generation failed.");
      const photo = { cloudinaryUrl: data.image, prompt: settings.prompt };
      setResult(photo);
      setHistory(previous => [photo, ...previous]);
      setShowHistory(false);
      window.dispatchEvent(new Event("credits_updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check your gallery before trying again.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return <main className={styles.workspace}>
    <div className={styles.top}>
      <button onClick={() => setShowHistory(!showHistory)}><LayoutGrid size={16} />{showHistory ? "Creator" : "View"}</button>
    </div>
    <div className={styles.stage}>
      {showHistory ? <section className={styles.gallery}>
        <h2>Recent images</h2>
        {!history.length && <p>{status === "authenticated" ? "Your generated images will appear here." : "Sign in to view your images."}</p>}
        {history.map(photo => <button key={photo.cloudinaryUrl} onClick={() => { setResult(photo); setShowHistory(false); }}>
          <img src={photo.cloudinaryUrl} alt={photo.prompt} /></button>)}
      </section> : busy ? <div className={styles.loading} role="status"><LoaderCircle className="animate-spin" />Creating your image…</div>
      : result ? <section className={styles.result}>
        <img src={result.cloudinaryUrl} alt={result.prompt} />
        <div>
          <button onClick={() => setPrompt(result.prompt)}>Reuse prompt</button>
          <a href={result.cloudinaryUrl.replace("/upload/", "/upload/fl_attachment/")} download target="_blank" rel="noreferrer"><Download size={15} />Download</a>
          <button onClick={() => setResult(undefined)}>New image</button>
        </div>
      </section> : <div className={styles.hero}>
        <div className={styles.fan}>{inspiration.map(([src, description]) =>
          <button key={src} title="Use this prompt" onClick={() => { setPrompt(description); input.current?.focus(); }}>
            <img src={src} alt={description} /></button>)}</div>
        <h1>Start creating with<br /><span>{model.label}</span></h1>
        <p>Describe a scene or pick an image above to try its prompt.</p>
      </div>}
    </div>
    <form className={styles.dock} onSubmit={event => {
      event.preventDefault();
      if (!prompt.trim()) return input.current?.focus();
      open("confirm");
    }}>
      {error && <div className={styles.error} role="alert">{error}<button type="button" aria-label="Dismiss" onClick={() => setError("")}><X size={15} /></button></div>}
      <fieldset disabled={busy}>
        <div className={styles.entry}>
          {(preview || avatar) && <button className={styles.thumb} type="button" title="Remove reference" onClick={() => attach()}>
            <img src={preview || avatar?.baseImage} alt={avatar?.name ?? "Reference"} /><X size={14} /></button>}
          <textarea ref={input} aria-label="Image prompt" value={prompt} maxLength={3000} onChange={e => setPrompt(e.target.value)}
            placeholder="Describe the scene you imagine…" onKeyDown={e => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
            }} />
        </div>
        <div className={styles.controls}>
          <label className={styles.setting} title="Upload a reference">
            <ImagePlus size={17} /><input type="file" aria-label="Upload reference" accept="image/png,image/jpeg,image/webp" onChange={e => {
              if (e.target.files?.[0]) attach(e.target.files[0]);
              e.target.value = "";
            }} />
          </label>
          <button type="button" aria-label="Choose avatar" title="Choose avatar" onClick={() => open("avatar")}><AtSign size={16} /></button>
          <Setting title="Model" value={model.label} options={imageModels.map(m => m.label)} onChange={label => {
            const next = imageModels.find(m => m.label === label);
            if (next) router.replace("/ai/image?model=" + next.id, { scroll: false });
          }}>{nano ? <img src="/model_logo/nanobanana-color.png" alt="" /> : <Aperture size={16} />}</Setting>
          <Setting title="Aspect ratio" options={ratios} value={ratio} onChange={setRatio}><Frame size={15} /></Setting>
          <Setting title="Resolution" options={resolutions} value={resolution} onChange={setResolution}><Maximize size={15} /></Setting>
          {nano && <>
            <Setting title="Reasoning" options={levels} value={level} onChange={setLevel}><Brain size={16} /></Setting>
            <Setting title="Background" options={backgrounds} value={background} onChange={value => {
              setBackground(value);
              if (value === "Transparent") setFormat("PNG");
            }}><Layers size={15} /></Setting>
          </>}
          <Setting title="Format" options={nano ? formats : formats.slice(0, 2)} value={actualFormat} onChange={value => {
            setFormat(value);
            if (value !== "PNG" && background === "Transparent") setBackground("Auto");
          }}><Scan size={16} /></Setting>
        </div>
        <button className={styles.generate} disabled={busy || status === "loading"} type="submit">
          <strong><Sparkles size={16} />{busy ? "Creating…" : "Generate"}</strong><span><Zap size={13} fill="currentColor" />{cost} credits</span>
        </button>
      </fieldset>
    </form>
    <dialog className={styles.dialog} ref={modal} onClick={e => { if (e.target === modal.current) modal.current.close(); }}>
      <div>
        <button className={styles.close} aria-label="Close" onClick={() => modal.current?.close()}><X size={18} /></button>
        {status !== "authenticated" ? <><h2>Sign in to continue</h2><Link href={login}>Sign in</Link></>
        : panel === "avatar" ? <><h2>Choose an avatar</h2>
          {avatars.map(person => <button key={person.clientId} onClick={() => { attach(); setAvatar(person); modal.current?.close(); }}>
            <img src={person.baseImage} alt="" />{person.name}</button>)}
          <Link href="/avatar">Manage avatars</Link></>
        : panel === "credits" ? <><h2>You need {cost} credits</h2><Link href="/pricing">View plans</Link></>
        : <><h2>Generate one image</h2><p>{model.label} · {ratio} · {resolution} · {actualFormat}</p><p>{prompt}</p>
          <button onClick={generate}>Confirm · {cost} credits</button></>}
      </div>
    </dialog>
  </main>;
}
