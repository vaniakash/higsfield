"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import { Check, LoaderCircle, LockKeyhole, Minus, Plus, Sparkles, Tag, ArrowDown, CircleFadingPlus } from "lucide-react";
import { useAnalytics } from "@/lib/useAnalytics";
import styles from "./pricing.module.css";

const PLANS = [
    {
      id: "value", name: "Beginner Pack",
      price: 249, mrp: 499, discount: 50, credits: 2500,
      available: true,
      features: [
        "Image generation",
        "HD quality output",
        "All art styles & models",
        "Commercial use",
        "Credits never expire",
        "Claude MCP automation",
        "NanoBanana Pro",
        "Wan 2.7 Image Pro",
        "GPT Image 2",
        "Seedream 4.5",
        "Grok Imagine Image 2.0",
        "Qwen Image 3",
        "Qwen Image Plus",
      ],
    },
    {
      id: "pro", name: "Creator Pack",
      price: 499, mrp: 999, discount: 50, credits: 4000,
      available: true,
      features: [
        "Influencer Training",
        "Image generation",
        "Limited video generation model",
        "Workflow Canvas",
        "Claude MCP automation",
        "Seedream 4.5",
        "Grok Imagine Image 2.0",
        "Qwen Image 3",
        "disabled:Motion Control",
        "Face Swap",
        "Image Upscale",
        "disabled:Video Upscale",
      ],
    },
    {
      id: "mega", name: "Professional Pack",
      price: 999, mrp: 1999, discount: 50, credits: 12000,
      available: true,
      features: [
        "Ultra HD output",
        "All art styles & models",
        "Commercial use",
        "Priority queue",
        "Video generation",
        "Claude MCP automation",
        "Seedream 4.5",
        "Grok Imagine Image 2.0",
        "Qwen Image 3",
        "Wan 2.6",
        "Wan 2.2 Fast",
        "LTX-2.3",
        "Pruna P-Video",
        "Nova Reel",
        "Veo 3.1 Fast",
        "Grok Video Pro",
        "Seedance 2.0",
        "Seedance Pro-Fast",
        "Seedance Lite",
      ],
    },
    {
      id: "premium", name: "Enterprise Pack",
      price: 1999, mrp: 3999, discount: 50, credits: 30000,
      available: true,
      features: [
        "Influencer Training",
        "Image generation",
        "Video generation",
        "Claude MCP automation",
        "Workflow Canvas",
        "Motion Control",
        "Face Swap",
        "Image Upscale",
        "Video Upscale",
        "Seedream 4.5",
        "Grok Imagine Image 2.0",
        "Qwen Image 3",
        "Nano Banana 2",
        "Z-image Turbo",
        "Kling Image O3",
        "GPT Image 2",
        "Kling 2.6 Pro",
        "Kling 3.0 Pro",
        "4K",
        "SeedVR Upscale 4K",
        "Seedance 2.0"
      ],
    },
  ];


const comparison = [
  ["Credits", ...PLANS.map(plan => plan.credits.toLocaleString("en-IN"))],
  ["Video generation", "—", "Limited", "Included", "Included"],
  ["Motion Control", "—", "—", "—", "Included"],
  ["Claude MCP", "Included", "Included", "Included", "Included"],
  ["Credit expiry", "Never", "Never", "Never", "Never"],
];

const questions = [
  ["How do credits work?", "Each generation uses credits from your balance. The cost depends on the tool and model you choose."],
  ["Will I be charged again?", "Each pack is a one-time purchase. Your credits never expire and you can buy another pack when you need it."],
  ["Which packs include video generation?", "Creator includes limited video generation. Professional and Enterprise include video generation. Motion Control is available with Enterprise."],
  ["How do I pay?", "Choose a pack and sign in with Google. PayU shows the payment methods available to you at checkout, including UPI."],
  ["When will my credits arrive?", "Allow up to one hour after payment verification. If your balance still hasn’t updated, contact support with your transaction ID."],
  ["Can I get a refund?", "Contact support within 24 hours of your purchase to request a refund."],
];

function submitToPayU(fields: Record<string, string>, payuUrl: string) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = payuUrl;
  Object.entries(fields).forEach(([name, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  });
  document.body.appendChild(form);
  form.submit();
}

/* ─── main component ────────────────────────────────────────────────────── */
export default function PricingPage() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [business, setBusiness] = useState(false);
  const [compare, setCompare] = useState(false);
  useAnalytics("pricing");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 5000);
  };

  // ── PayU checkout handler ──────────────────────────────────────────────────────────
  const handlePayUPurchase = async (plan: (typeof PLANS)[0]) => {
    if (!plan.available || loading || status === "loading") return;
    if (status === "unauthenticated") { signIn("google"); return; }

    setLoading(plan.id);

    fetch("/api/payment/track-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId: plan.id, planName: plan.name, amount: plan.price }),
    }).catch(() => { });

    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId: plan.id,
          userEmail: session?.user?.email ?? "",
          userId: (session?.user as { id?: string })?.id ?? "",
          userName: session?.user?.name ?? "User",
        }),
      });

      if (!res.ok) throw new Error("Failed to create order");

      const { key, txnid, amount, productinfo, firstname, email, surl, furl, hash, payuUrl } = await res.json();
      submitToPayU({ key, txnid, amount, productinfo, firstname, email, surl, furl, hash }, payuUrl);
    } catch (err) {
      console.error(err);
      showToast("Something went wrong. Please try again.");
      setLoading(null);
    }
  };


  return (
    <div className={styles.page}>
      <section className={styles.banner} aria-label="Credit pack offer">
        <div>
          <span className={styles.offer}><Tag size={12} fill="currentColor"/> Special offer</span>
          <h2><strong>50% off all credit packs</strong>For AI image &amp; video creation</h2>
          <p>Pay once and use your credits whenever you need them.</p>
        </div>
        <div className={styles.stats}>
          <p>One-time packs from ₹249</p>
          <div><b>4<small>Packs</small></b><b>50%<small>Off</small></b><b>30K<small>Max credits</small></b></div>
        </div>
      </section>
      <div className={styles.strip}>
        <p><Tag size={14} fill="currentColor"/> Claude MCP automation <span>included with every pack</span></p>
        <p><Tag size={14} fill="currentColor"/> Motion Control <span>available with Enterprise</span></p>
      </div>
      <div className={styles.intro}>
        <div><h1>All plans</h1><p>For individual creators &amp; enterprises</p></div>
        <div className={styles.controls}>
          <div className={styles.toggle} role="group" aria-label="Plan type">
            <button aria-pressed={!business} onClick={() => setBusiness(false)}>Individual</button>
            <button aria-pressed={business} onClick={() => setBusiness(true)}>Business plans</button>
            <span>Enterprise<strong>Motion Control</strong></span>
          </div>
          <button className={styles.compare} role="switch" aria-checked={compare} onClick={() => setCompare(!compare)}>
            Compare <i/> <strong>Save 50%</strong>
          </button>
        </div>
      </div>

      {compare && (
        <div className={styles.comparison} tabIndex={0} role="region" aria-label="Compare credit packs">
          <table>
            <thead><tr><th>Features</th>{PLANS.map(plan => (
              <th key={plan.id} scope="col"><a href={"#plan-btn-" + plan.id} onClick={() => setBusiness(plan.id === "premium")}>{plan.name.replace(" Pack", "")}</a></th>
            ))}</tr></thead>
            <tbody>
              {comparison.map(([label, ...values]) => (
                <tr key={label}><th scope="row">{label}</th>{values.map((value, i) => <td key={PLANS[i].id}>{value}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <section className={styles.cards} id="credit-packs" data-business={business} aria-label="Credit packs">
        {PLANS.map((plan, index) => {
          const featured = plan.id === "pro";
          const subtitles = ["For first-time AI creators", "For everyday AI creation", "For ambitious AI projects", "For teams using Motion Control"];
          return (
            <article key={plan.id} className={styles.card} data-pack={plan.id}>
              <div className={styles.panel}>
                <header>
                  <h2>{plan.name.replace(" Pack", "")}</h2>
                  {featured && <span className={styles.popular}><Sparkles size={13} fill="currentColor"/>Most popular</span>}
                  {plan.id === "mega" && <span className={styles.popular}>12K credits</span>}
                </header>
                <p>{subtitles[index]}</p>
                <div className={styles.price}>
                  <s>₹{plan.mrp.toLocaleString("en-IN")}</s>₹{plan.price.toLocaleString("en-IN")}<small>one-time</small>
                </div>
                <button id={"plan-btn-" + plan.id} className={styles.buy}
                disabled={!!loading || status === "loading" || !plan.available}
                onClick={() => handlePayUPurchase(plan)}>
                {loading === plan.id ? <><LoaderCircle size={16} className="animate-spin"/>Opening checkout…</> : <>Get {plan.name.replace(" Pack", "")}<span>−{plan.discount}% · Save ₹{(plan.mrp - plan.price).toLocaleString("en-IN")}</span></>}
              </button>
              </div>
              <div className={styles.credits}><CircleFadingPlus size={17}/>
                {plan.credits.toLocaleString("en-IN")} credits <small>/ pack</small>
              </div>
              <ul>
                {plan.features.map(feature => {
                  const included = !feature.startsWith("disabled:");
                  return <li key={feature} data-included={included}>
                    {included ? <Check size={15} aria-label="Included"/> : <Minus size={15} aria-label="Not included"/>}
                    {feature.replace("disabled:", "")}
                  </li>;
                })}
              </ul>
            </article>
          );
        })}
      </section>
      <a className={styles.pick} href="#credit-packs" onClick={() => setCompare(false)}>Pick your plan <ArrowDown size={18}/></a>
      <div className={styles.note}><LockKeyhole size={14}/> Secure checkout with PayU</div>
      <section className={styles.faq}>
        <h2>Frequently asked questions</h2>
        {questions.map(([title, answer]) => (
          <details key={title}>
            <summary>{title}<Plus size={18}/></summary>
            <p>{answer}</p>
          </details>
        ))}
        <Link href="/help">Visit the help center</Link>
      </section>
      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} Higsfield</span>
        <Link href="/help">Help center</Link><Link href="/terms">Terms</Link>
        <Link href="/privacy">Privacy</Link><Link href="/cookie">Cookies</Link>
      </footer>
      {toast && <div role="alert" className={styles.toast}>{toast}</div>}
    </div>
  );
}
