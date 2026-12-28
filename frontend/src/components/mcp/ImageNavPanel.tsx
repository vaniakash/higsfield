import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Images, ScanFace } from "lucide-react";
import { imageModels } from "@/lib/image-workspace";
import { MODELS } from "@/components/tools/image-presets";
import styles from "./ImageNavPanel.module.css";

const generator = "/tools/creator/text-to-image";
const cards = [
  { name: "Create Image", href: "/ai/image?model=nano-banana-3", image: "/home/image.webp", position: "center" },
  { name: "Edit Image", href: "/tools/creator/image-editor", image: "/image8.webp", position: "center" },
  { name: "Character Templates", href: "/avatar/templates", image: "/sofia/image.webp", position: "center 35%" },
  { name: "AI Influencer", href: "/tools/creator/ai-influencer", image: "/home/influencer.webp", position: "center 35%" },
];

export function ImageNavPanel({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  return (
    <nav id="image-navigation" className={styles.panel} aria-label="Image tools and models" hidden={!open}>
      {open && (
        <>
          <section className={styles.tools} aria-labelledby="image-tools-heading">
            <h2 id="image-tools-heading">Image tools</h2>
            <div className={styles.cards}>
              {cards.map(({ name, href, image, position }) => (
                <Link className={styles.card} key={href} href={href} onClick={onNavigate}>
                  <Image src={image} alt="" fill unoptimized style={{ objectPosition: position }} />
                  <span>{name}<ArrowUpRight size={16} aria-hidden="true" /></span>
                </Link>
              ))}
            </div>
            <div className={styles.features}>
              <Link href="/tools/creator/face-swap" onClick={onNavigate}><ScanFace size={16} aria-hidden="true" /> Face Swap</Link>
              <Link href="/eros" onClick={onNavigate}><Images size={16} aria-hidden="true" /> FLUX Studio</Link>
            </div>
          </section>
          <section className={styles.models} aria-labelledby="image-models-heading">
            <h2 id="image-models-heading">Image models</h2>
            {imageModels.map(({ id, label }) => (
              <Link key={id} href={`/ai/image?model=${id}`} onClick={onNavigate}>
                <Images size={18} aria-hidden="true" />{label}
              </Link>
            ))}
            {MODELS.map(({ id, label, logo }) => (
              <Link key={id} href={`${generator}?model=${id}`} onClick={onNavigate}>
                <Image src={logo} alt="" width={20} height={20} unoptimized />
                {label}
              </Link>
            ))}
            <Link className={styles.studio} href="/ai-image-studio" onClick={onNavigate}>
              Explore Image Studio <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </section>
        </>
      )}
    </nav>
  );
}
