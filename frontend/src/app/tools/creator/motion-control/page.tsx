"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, CircleHelp, Film, LogOut, Tag, Video, Volume2, VolumeX, X } from "lucide-react";

import "./motion.css";
import { McpNavbar } from "@/components/mcp/McpNavbar";

type CharacterOrientation = "image" | "video";

const clips = Array.from({ length: 10 }, (_, index) => {
  const name = "motion-" + String(index + 1).padStart(2, "0");
  return { name, src: "https://res.cloudinary.com/lmdfyzhf/video/upload/" + name + ".mp4" };
});

// Maps fal.ai status → UI stage index
const FAL_STATUS_STAGE: Record<string, number> = {
  IN_QUEUE:    1,
  IN_PROGRESS: 2,
  COMPLETED:   4,
};

const STAGES = [
  { label: "Initializing",  desc: "Preparing & uploading assets",    pct: 5,  color: "#818cf8" },
  { label: "Queuing",       desc: "Waiting for GPU slot",             pct: 20, color: "#60a5fa" },
  { label: "Rendering",     desc: "Transferring motion to character", pct: 65, color: "#a78bfa" },
  { label: "Finalizing",    desc: "Encoding & compressing video",     pct: 90, color: "#34d399" },
  { label: "Done",          desc: "Your video is ready!",             pct: 100, color: "#fbbf24" },
];

export default function MotionControlPage() {
  const { status } = useSession();
  const router = useRouter();

  // Access state
  const [hasAccess, setHasAccess]   = useState<boolean | null>(null);

  // Inputs
  const [prompt, setPrompt]                   = useState("");
  const [imageUrl, setImageUrl]               = useState("");
  const [videoUrl, setVideoUrl]               = useState("");
  const [videoFileName, setVideoFileName]     = useState("");
  const [orientation, setOrientation]         = useState<CharacterOrientation>("image");
  const [keepSound, setKeepSound]             = useState(true);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Generation state
  const [generating, setGenerating]   = useState(false);
  const [progress, setProgress]       = useState(0);
  const [stageIndex, setStageIndex]   = useState(0);
  const [elapsed, setElapsed]         = useState(0);
  const [videoResult, setVideoResult] = useState<string | null>(null);
  const [error, setError]             = useState<string | null>(null);
  const [noAccess, setNoAccess]       = useState(false);
  const [queuePos, setQueuePos]       = useState<number | null>(null);

  const elapsedRef      = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef    = useRef<number>(0);
  const statusUrlRef    = useRef<string | null>(null);
  const responseUrlRef  = useRef<string | null>(null);

  // Check access
  useEffect(() => {
    if (status !== "authenticated") return;
    const controller = new AbortController();
    fetch("/api/user/sync-pro", { signal: controller.signal })
      .then((r) => r.ok ? r.json() : null)
      .then((d) => {
        if (d) setHasAccess(!!d.motionControlAccess);
      })
      .catch(() => { /* The submission endpoint also checks access. */ });
    return () => controller.abort();
  }, [status]);

  const stopAll = useCallback((finalProgress = 100, finalStage = 4) => {
    if (elapsedRef.current)      clearInterval(elapsedRef.current);
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    elapsedRef.current      = null;
    pollIntervalRef.current = null;
    setProgress(finalProgress);
    setStageIndex(finalStage);
    setGenerating(false);
  }, []);

  // Polling function — accepts the exact fal.ai URLs from the first response
  const startPolling = useCallback((requestId: string, initialStatusUrl?: string, initialResponseUrl?: string) => {
    statusUrlRef.current   = initialStatusUrl || null;
    responseUrlRef.current = initialResponseUrl || null;
    setStageIndex(1); // Queuing stage
    setProgress(20);

    let checking = false;
    const poll = async () => {
      if (checking) return;
      checking = true;
      try {
        // Build query params — pass the exact fal.ai URLs so backend can use them directly
        const params = new URLSearchParams({ requestId });
        if (statusUrlRef.current)   params.set("statusUrl",   statusUrlRef.current);
        if (responseUrlRef.current) params.set("responseUrl", responseUrlRef.current);

        const res  = await fetch(`/api/motion-control?${params.toString()}`);
        const data = await res.json();

        if (!res.ok) {
          stopAll(0, 0);
          window.dispatchEvent(new Event("credits_updated"));
          setError(data.error || "Status check failed.");
          return;
        }

        // Update the URLs in case they change (they shouldn't, but just in case)
        if (data.statusUrl)   statusUrlRef.current   = data.statusUrl;
        if (data.responseUrl) responseUrlRef.current = data.responseUrl;

        const falStatus = data.status as string;
        const newStage  = FAL_STATUS_STAGE[falStatus] ?? 1;
        setStageIndex(newStage);

        if (falStatus === "IN_QUEUE") {
          setProgress(20);
          if (data.queuePosition != null) setQueuePos(data.queuePosition);
        } else if (falStatus === "IN_PROGRESS") {
          setQueuePos(null);
          // Animate progress from 20 → 90 while in progress
          setProgress((prev) => Math.min(prev + 2, 90));
        } else if (falStatus === "COMPLETED") {
          stopAll(100, 4);
          setVideoResult(data.videoUrl);
          window.dispatchEvent(new Event("credits_updated"));
        } else if (falStatus === "FAILED" || falStatus === "CANCELLED") {
          stopAll(0, 0);
          setError(data.error || `Generation ${falStatus}. Credits refunded.`);
        }
      } catch (e) {
        // Network error during poll — keep polling, user will see elapsed time
        console.warn("[motion-control poll] Network error, retrying…", e);
      } finally {
        checking = false;
      }
    };

    // Poll immediately and then every 6 seconds
    poll();
    pollIntervalRef.current = setInterval(poll, 6000);
  }, [stopAll]);

  const readers = useRef<Partial<Record<CharacterOrientation, FileReader>>>({});
  const upload = (kind: CharacterOrientation, input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (!file) return;
    input.value = "";
    if (!file.type.startsWith(kind + "/")) {
      setError("Please choose a valid " + kind + " file.");
      return;
    }
    setError(null);
    readers.current[kind]?.abort();
    const reader = new FileReader();
    readers.current[kind] = reader;
    if (kind === "video") {
      setVideoUrl("");
      setVideoFileName(file.name);
    } else setImageUrl("");
    reader.onload = () => {
      if (kind === "image") setImageUrl(String(reader.result));
      else setVideoUrl(String(reader.result));
    };
    reader.onerror = () => {
      if (kind === "video") setVideoFileName("");
      setError("Could not read this file. Please choose another.");
    };
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    if (!imageUrl || !videoUrl || generating) return;
    if (status === "loading") return;
    if (status !== "authenticated") {
      router.push("/login?callbackUrl=/tools/creator/motion-control");
      return;
    }
    if (hasAccess === false) { setNoAccess(true); return; }

    setError(null);
    setNoAccess(false);
    setVideoResult(null);
    setQueuePos(null);
    setGenerating(true);
    setProgress(5);
    setStageIndex(0);
    setElapsed(0);
    startTimeRef.current = Date.now();

    elapsedRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    try {
      const res = await fetch("/api/motion-control", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          prompt:               prompt.trim(),
          image_url:            imageUrl,
          video_url:            videoUrl,
          character_orientation: orientation,
          keep_original_sound:  keepSound,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        stopAll(0, 0);
        if (data.code === "NO_MOTION_CONTROL_ACCESS") setNoAccess(true);
        else setError(data.error || "Submission failed.");
        return;
      }

      // Successfully submitted — start polling with the exact fal.ai URLs
      if (!data.requestId) throw new Error("Missing generation ID.");
      window.dispatchEvent(new Event("credits_updated"));
      startPolling(data.requestId, data.statusUrl, data.responseUrl);

    } catch (err: unknown) {
      stopAll(0, 0);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const reset = () => {
    stopAll(0, 0);
    setVideoResult(null);
    setError(null);
    setQueuePos(null);
    setProgress(0);
  };

  const download = () => {
    if (!videoResult) return;
    const a = document.createElement("a");
    a.href = videoResult;
    a.download = `motion-control-${Date.now()}.mp4`;
    a.click();
  };

  // Cleanup on unmount
  useEffect(() => () => {
    if (elapsedRef.current)      clearInterval(elapsedRef.current);
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
  }, []);

  const [sceneControl, setSceneControl] = useState(true);
  const [help, setHelp] = useState(false);
  const [promo, setPromo] = useState(true);
  const [audible, setAudible] = useState<string | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const resultRef = useRef<HTMLElement>(null);
  const libraryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (videoResult) resultRef.current?.scrollIntoView({ block: "nearest" });
  }, [videoResult]);

  return (
    <div className="motion-page">
      {promo && <div className="motion-promo">
        <Tag size={14} fill="currentColor" />
        <strong>Unlock more creative power<span> with a Higsfield plan</span></strong>
        <Link href="/pricing">View plans</Link>
        <button aria-label="Dismiss offer" onClick={() => setPromo(false)}><X size={18}/></button>
      </div>}
      <McpNavbar />
      <div className="motion-workspace">
        <aside className="motion-form" aria-label="Motion controls">
          <nav className="motion-tabs" aria-label="Video tools">
            <Link href="/tools/creator/kling-video">Create video</Link>
            <span aria-current="page">Motion Control</span>
          </nav>
          <div className="motion-fields">
            <input ref={videoInputRef} type="file" accept="video/*" hidden onChange={e => upload("video", e.target)}/>
            <input ref={imageInputRef} type="file" accept="image/*" hidden onChange={e => upload("image", e.target)}/>
            <button className="motion-upload" onClick={() => videoInputRef.current?.click()}>
              {videoUrl ? <video src={videoUrl} muted loop autoPlay playsInline className="motion-preview"/>
                : <span><Video size={16} fill="currentColor"/></span>}
              <strong>{videoFileName || "Add motion to copy"}</strong>
              <small>{videoUrl ? "Replace video" : "Video duration: 3–30 seconds"}</small>
            </button>
            <button className="motion-upload" onClick={() => imageInputRef.current?.click()}>
              {imageUrl ? (
                // Local data URL from the user's file picker
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="Your character" className="motion-preview"/>
              ) : <span><LogOut size={16}/></span>}
              <strong>{imageUrl ? "Replace character" : "Add your character"}</strong>
              <small>Image with visible face and body</small>
            </button>
            <div className="motion-setting motion-model">
              <Film size={32}/><div><small>Model</small>Kling Motion Control · v3 Pro</div>
            </div>
            <div className="motion-setting"><span>Quality</span>Provider default</div>
            <div className="motion-scene">
              <div className="motion-setting">Scene control mode
                <button role="switch" aria-checked={sceneControl} aria-label="Scene control mode"
                  onClick={() => { setSceneControl(!sceneControl); if (sceneControl) setOrientation("video"); }}><i/></button>
              </div>
              {sceneControl && <>
                <div className="motion-segment">
                  {(["video", "image"] as const).map(v => (
                    <button key={v} aria-pressed={orientation === v} onClick={() => setOrientation(v)}>{v}</button>
                  ))}
                </div>
                <small>Choose the scene source. Image supports up to 10 seconds, video up to 30 seconds.</small>
              </>}
            </div>
            <textarea aria-label="Prompt" placeholder="Describe your scene (optional)" value={prompt}
              onChange={e => setPrompt(e.target.value)}/>
            <label className="motion-sound"><input type="checkbox" checked={keepSound}
              onChange={e => setKeepSound(e.target.checked)}/> Keep original sound</label>
          </div>
          <div className="motion-footer">
            {error && <p role="alert">{error}</p>}
            {noAccess && <Link href="/pricing#plan-btn-premium">Enterprise access required — view plans</Link>}
            <button className="motion-generate" disabled={!imageUrl || !videoUrl || generating || status === "loading"}
              title="20 credits per generation" onClick={generate}>
              {generating ? `${STAGES[stageIndex].label} · ${Math.round(progress)}%` : "Generate ✦ 20"}
            </button>
          </div>
        </aside>
        <main className="motion-library">
          <button className="motion-help" aria-expanded={help} onClick={() => {
            if (!help) libraryRef.current?.scrollTo({ top: 0 });
            setHelp(!help);
          }}>
            <CircleHelp size={15}/> How it works
          </button>
          <div className="motion-scroll" ref={libraryRef}>
            {help && <p className="motion-help-text">Choose a motion or upload a video, add your character image,
              select the scene source, then generate. Each generation uses 20 credits.</p>}
            <section className="motion-hero">
              <div>
                <h1>Recreate any <em>motion</em><br/>with your image</h1>
                <p>Copy motion from any video and place your character into the same movement.</p>
              </div>
              <div className="hero-collage" aria-hidden="true">
                {clips.slice(0, 3).map(({src}) => <video key={src} src={src} autoPlay muted loop playsInline/>)}
              </div>
            </section>
            {generating && <p role="status">{STAGES[stageIndex].desc} · {elapsed}s {queuePos !== null && `· Queue ${queuePos}`}</p>}
            {videoResult && <section ref={resultRef} className="motion-result">
              <video src={videoResult} controls playsInline/>
              <button onClick={download}>Download</button><button onClick={reset}>New generation</button>
            </section>}
            <section className="motion-library-panel">
              <h2>Start by copying motion from library</h2>
              <div className="motion-grid">
                {clips.map(({name, src}) => {
                  const selected = videoUrl === src;
                  const muted = audible !== name;
                  const unavailable = failed.includes(name);
                  return (
                    <div key={name} className="motion-card">
                      <video src={src} autoPlay muted={muted} loop playsInline preload="metadata" aria-label={name}
                        onError={() => setFailed(prev => [...prev, name])}/>
                      {unavailable ? <button className="motion-select" onClick={e => {
                        setFailed(prev => prev.filter(id => id !== name));
                        e.currentTarget.parentElement?.querySelector("video")?.load();
                      }}>Retry {name}</button> : <>
                        <button className="motion-select" aria-label={`Select ${name}`} aria-pressed={selected}
                          onClick={() => {
                            readers.current.video?.abort();
                            setVideoUrl(src);
                            setVideoFileName(name + ".mp4");
                            setError(null);
                          }}>
                          {selected && <span><Check size={13}/> Selected</span>}
                        </button>
                        <button className="motion-mute" aria-label={`${muted ? "Unmute" : "Mute"} ${name}`}
                          onClick={() => setAudible(muted ? name : null)}>
                          {muted ? <VolumeX size={16}/> : <Volume2 size={16}/>}
                        </button>
                      </>}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
