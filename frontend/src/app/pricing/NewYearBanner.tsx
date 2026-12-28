import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { winterScene } from "./winterScene";
import styles from "./NewYearBanner.module.css";

export function Countdown({ compact = false } = {}) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now.getFullYear() + 1, 0, 1).getTime();
    function tick() {
      const seconds = Math.ceil((midnight - Date.now()) / 1000);
      const today = new Date();
      if (seconds <= 0 || (today.getMonth() === 0 && today.getDate() === 1)) {
        setTime("Happy New Year!");
        return;
      }
      const days = Math.floor(seconds / 86400);
      const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
      setTime((days ? days + "d " : "") + clock.map(n => String(n).padStart(2, "0")).join(":"));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <div className={compact ? styles.compact : styles.sign}>
    {time.includes("!") ? <strong>{time}</strong> : <>
      <span>New Year in</span>
      <b role="timer">{time || "--:--:--"}</b>
    </>}
  </div>;
}

export function WinterAnimation({ home = false } = {}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);
  useEffect(() => winterScene(canvas.current!, paused, elapsed, home), [paused, home]);

  return <>
    <canvas ref={canvas} aria-hidden="true" />
    <button className={styles.motion} type="button" aria-label={paused ? "Play winter animation" : "Pause winter animation"}
      onClick={() => setPaused(!paused)}>
      {paused ? <Play size={12}/> : <Pause size={12}/>}
    </button>
  </>;
}

export default function NewYearBanner() {
  return <section className={styles.banner} aria-label="New Year credit pack offer">
    <WinterAnimation />
    <div className={styles.copy}>
      <h2><strong>The New Year sale is live</strong>50% off all credit packs</h2>
      <p>One-time packs from ₹249. Credits never expire.</p>
    </div>
    <Countdown />
  </section>;
}
