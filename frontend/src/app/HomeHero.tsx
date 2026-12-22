"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import styles from "./home.module.css";

const showcases = [
  ["Higsfield · AI influencer studio", "/home/afterglow.webp"],
  ["Image to video with Kling", "/home/video.webp"],
  ["Higsfield · Character portraits", "/home/influencer.webp"],
  ["Creative motion studies", "/image6.webp"],
  ["Higsfield · Cinematic video", "/featured/featuredf.webp"],
];

const reels = [
  "/loginlayout/ve.mp4",
  "/video/288bc2e5acb546f49d5d7cc82fc579a4.mp4",
  "/video/33f2ca62194a4c84b5d7053759dfa639.mp4",
  "/video/37344a8a6bf6480eb50595c350d7764b.mp4",
  "/video/572d0a015aed411c987f968d771aa470.mp4",
];

export function HomeHero({ onStart }: { onStart: () => void }) {
  const row = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  function step(by: number) {
    setIndex(i => ((i ?? 0) + by + reels.length) % reels.length);
  }

  useEffect(() => {
    const videos = row.current?.querySelectorAll("video");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && index === null && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          void video.play().catch(() => {});
        } else video.pause();
      }
    }, { threshold: 0.2 });
    videos?.forEach(video => observer.observe(video));
    return () => observer.disconnect();
  }, [index]);

  function slide(direction: number) {
    const width = row.current?.firstElementChild?.clientWidth ?? 0;
    row.current?.scrollBy({ left: direction * (width + 20), behavior: "smooth" });
  }

  return (
    <section className={styles.showcase} aria-label="Featured videos">
      <h1 className="sr-only">Higsfield AI image, video and influencer studio</h1>
      <div className={styles.rail} ref={row}>
        {showcases.map(([title, poster], i) => (
          <button key={title} onClick={() => {
            setIndex(i);
            dialog.current?.showModal();
            onStart();
          }}>
            <video src={reels[i]} poster={poster} muted playsInline loop preload="none" aria-hidden="true" />
            <span>{title}</span>
          </button>
        ))}
      </div>
      <button className={styles.prev} aria-label="Scroll featured videos left" onClick={() => slide(-1)}><ChevronLeft/></button>
      <button className={styles.next} aria-label="Scroll featured videos right" onClick={() => slide(1)}><ChevronRight/></button>
      <dialog ref={dialog} className={styles.player} aria-label="Higsfield video showcase"
        onClose={() => setIndex(null)} onClick={e => {
          if (e.target === dialog.current) dialog.current.close();
        }}>
        {index !== null && (
          <div>
            <video key={index} src={reels[index]} autoPlay muted playsInline controls
              onEnded={() => step(1)} aria-label={`Higsfield clip ${index + 1}`} />
            <div className="flex items-center justify-between gap-4 p-3 text-sm tabular-nums">
              <button aria-label="Previous clip" onClick={() => step(-1)}><ChevronLeft /></button>
              <span aria-live="polite">{index + 1} / {reels.length}</span>
              <button aria-label="Next clip" onClick={() => step(1)}><ChevronRight /></button>
              <button className="ml-auto" aria-label="Close reel" onClick={() => dialog.current?.close()}><X /></button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

export function ModelBar() {
  return (
    <div className={styles.models}>
      <span>Powered by</span>
      <div><Image alt="" width={32} height={32} src="/model_logo/gpt.png" />OpenAI</div>
      <div className={styles.gemini}>
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M16 0Q18 14 32 16Q18 18 16 32Q14 18 0 16Q14 14 16 0"/>
        </svg>Gemini
      </div>
      <div className={styles.flux}>
        <svg viewBox="0 0 36 32" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M2 28 18 3l16 25H2Zm6 0L21 8M14 28l10-15M20 28l7-10M26 28l4-6" />
        </svg>FLUX
      </div>
      <div className={styles.qwen}><Image alt="" width={32} height={32} src="/model_logo/Qwen_logo.png" />Qwen</div>
      <div><Image alt="" width={32} height={32} src="/model_logo/seedream.png" />Seedream</div>
    </div>
  );
}
