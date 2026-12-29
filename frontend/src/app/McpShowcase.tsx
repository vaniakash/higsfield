import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import styles from "./McpShowcase.module.css";

const photos = [
  ["1-72252a23db", "Ava on the beach"],
  ["2-63d3c0bf71", "Sunset at the infinity pool"],
  ["3-fbf987b59a", "Ava in morning light"],
  ["4-084ae8f3e2", "City lights through the hotel window"],
  ["5-31c885f93c", "Ava on a boat at sea"],
  ["6-3c68557a38", "Portrait by candlelight"],
  ["7-bcf2a85b69", "Ava beside the resort pool"],
  ["8-9d8d943762", "Evening portrait with string lights"],
];

function photo(index: number, width: number) {
  return `https://res.cloudinary.com/z6nizbkh/image/upload/f_auto,q_auto,w_${width}/higsfield/home/mcp/ava-${photos[index][0]}.jpg`;
}

const clients = {
  claude: {
    name: "Claude", icon: "/claude-color.webp",
    prompt: "Make a week of Instagram photos for Ava. Give me eight candid shots from her beach holiday.",
    answer: "Here’s Ava’s week, from a morning on the sand to a night overlooking the city. I kept her look consistent across all eight photos.",
  },
  chatgpt: {
    name: "ChatGPT", icon: "/model_logo/gpt.png",
    prompt: "Create eight portraits of Ava for an Instagram carousel. Mix sunny beach days with quiet evenings at the hotel.",
    answer: "I paired the beach and pool shots with softer evening portraits. All eight use the same 4:5 crop, ready for your carousel.",
  },
};

export default function McpShowcase() {
  const [client, setClient] = useState<keyof typeof clients>("claude");
  const [index, setIndex] = useState(0);
  const preview = useRef<HTMLDialogElement>(null);
  const current = clients[client];
  const move = (step: number) => setIndex(i => (i + step + photos.length) % photos.length);

  return <section id="mcp-showcase" className={styles.showcase} aria-labelledby="mcp-title">
    <h2 id="mcp-title">Use Higsfield inside <span>ChatGPT and Claude</span></h2>
    <div className={styles.switcher} role="group" aria-label="Choose an assistant">
      {(["claude", "chatgpt"] as const).map(id =>
        <button key={id} aria-pressed={client === id} onClick={() => setClient(id)}>
          <Image src={clients[id].icon} width={20} height={20} alt="" />{clients[id].name}
        </button>)}
    </div>
    <div className={styles.frame}>
      <div className={styles.chat}>
        <h3><Image src={current.icon} width={22} height={22} alt="" />{current.name}</h3>
        <div className={styles.messages} aria-live="polite">
          <p className={styles.prompt}>{current.prompt}</p>
          <p>{current.answer}</p>
        </div>
        <div className={styles.brand}><Image src="/higsfield.png" width={17} height={17} alt="" />Higsfield</div>
        <button className={styles.batch} onClick={() => { setIndex(0); preview.current?.showModal(); }}>
          <Image src={photo(0,120)} unoptimized width={52} height={52} alt="" />
          <span>Made 8 photos<small>4:5</small></span>
        </button>
        <div className={styles.action}>
          <span>A week of photos from one prompt.</span>
          <Link href={`/mcp?client=${client}`}>Set up Higsfield MCP</Link>
        </div>
      </div>
      <div className={styles.results}>
        <h3>Result</h3>
        <div className={styles.gallery}>
          {photos.map(([id, alt], i) =>
            <button key={id} aria-label={`Preview ${alt}`} onClick={() => { setIndex(i); preview.current?.showModal(); }}>
              <Image src={photo(i,480)} unoptimized width={480} height={600} alt={alt} />
            </button>)}
        </div>
      </div>
    </div>
    <dialog className={styles.preview} ref={preview} aria-label="Photo preview"
      onClick={e => { if (e.target === e.currentTarget) preview.current?.close(); }}
      onKeyDown={e => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}>
      <Image src={photo(index,900)} loading="lazy" unoptimized width={900} height={1125} alt={photos[index][1]} />
      <div>
        <button aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft /></button>
        <span aria-live="polite">{index + 1} / {photos.length}</span>
        <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight /></button>
        <button aria-label="Close preview" onClick={() => preview.current?.close()}><X /></button>
      </div>
    </dialog>
  </section>;
}
