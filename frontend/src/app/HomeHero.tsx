"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import styles from "./home.module.css";

const scenes = [
  { name: "Neon portrait", image: "/home/afterglow.webp" },
  { name: "Deep sea", image: "/image6.webp" },
  { name: "Desert winds", image: "/featured/featuredf.webp" },
];

const reels = [
  "/loginlayout/ve.mp4",
  "/video/288bc2e5acb546f49d5d7cc82fc579a4.mp4",
  "/video/33f2ca62194a4c84b5d7053759dfa639.mp4",
  "/video/37344a8a6bf6480eb50595c350d7764b.mp4",
  "/video/572d0a015aed411c987f968d771aa470.mp4",
];

function Showcase() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  function step(by: number) {
    setIndex(i => ((i ?? 0) + by + reels.length) % reels.length);
  }

  return (
    <>
      <button className={styles.play} onClick={() => {
        setIndex(0);
        dialog.current?.showModal();
      }}>
        <span><Play size={15} fill="white" /></span> Watch reel
      </button>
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
    </>
  );
}

export function HomeHero({ onStart }: { onStart: () => void }) {
  const [scene, setScene] = useState(0);
  return (
    <section className={styles.hero} aria-label="Higsfield creative studio" data-scene={scene}>
      <div className={styles.art}>
        <Image key={scene} src={scenes[scene].image} alt="" fill priority unoptimized />
      </div>
      <div className={styles.heroCopy}>
        <Link className={styles.announcement} href="/ai-image-studio">
          <span>New</span> AI Image Studio <ArrowRight size={16} />
        </Link>
        <h1>Your AI Content<br />Creation Studio</h1>
        <p>Design AI influencers, generate images, and turn a single photo into a cinematic video.</p>
        <div className={styles.ctas}>
          <Link href="/tools/creator" className={styles.start} onClick={onStart}>
            Start creating <ArrowRight size={19} />
          </Link>
          <Showcase />
        </div>
      </div>
      <div className={styles.thumbnails} role="group" aria-label="Choose hero artwork">
        {scenes.map(({ name, image }, i) => (
          <button key={name} aria-label={name} aria-pressed={scene === i}
            onClick={() => setScene(i)}>
            <Image src={image} alt="" width={140} height={94} />
          </button>
        ))}
      </div>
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
