"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Building2, Check, ChevronDown, Languages, LogOut, Menu, Search, Tag, UserRound, X, Zap } from "lucide-react";
import { ImageNavPanel } from "./ImageNavPanel";
import { McpNavDropdown } from "./McpNavDropdown";
import styles from "./McpNavbar.module.css";

const motion = "/tools/creator/motion-control";
const enterprise = "/pricing#plan-btn-premium";
const primary = [
  ["Home", "/"], ["Image", "/ai/image?model=nano-banana-3"], ["Video", "/tools/creator/kling-video"],
  ["Audio", ""], ["MCP", "/mcp"], ["Agentic", ""], ["Studios", "/eros"],
  ["Community", "/explore"], ["Contests", ""], ["Arena", ""], ["Learn", "/guides"],
];
const extra = [
  ["Influencer studio", "/ai-influencer-studio"], ["FLUX Studio", "/eros"],
  ["Avatar", "/avatar"], ["Templates", "/avatar/templates"], ["Text to image", "/tools/creator/text-to-image"],
  ["All tools", "/tools/creator"], ["Motion Control", motion],
  ["Image editor", "/tools/creator/image-editor"], ["AI Influencer", "/tools/creator/ai-influencer"],
  ["My gallery", "/galary"], ["MCP API keys", "/mcp-keys"], ["Blog", "/blog"], ["Help center", "/help"],
];
const destinations = [...primary, ...extra.filter(([,href]) => href !== "/eros"), ["Enterprise", enterprise], ["Pricing", "/pricing"]]
  .filter(([, href]) => href);

export function McpNavbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [credits, setCredits] = useState<number | null>(null);
  const [panel, setPanel] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDialogElement>(null);
  const close = () => setPanel(null);
  const toggle = (name: string) => setPanel(current => current === name ? null : name);
  const openSearch = useCallback(() => {
    setPanel(null);
    setQuery("");
    searchRef.current?.showModal();
  }, []);

  useEffect(() => {
    if (status !== "authenticated") return;
    const controller = new AbortController();
    const fetchCredits = async () => {
      try {
        const res = await fetch("/api/user/credits", { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setCredits(typeof data.credits === "number" ? data.credits : 0);
        }
      } catch {
        // Optional balance indicator on marketing page.
      }
    };
    void fetchCredits();
    window.addEventListener("credits_updated", fetchCredits);
    window.addEventListener("eromify_credits_updated", fetchCredits);
    return () => {
      controller.abort();
      window.removeEventListener("credits_updated", fetchCredits);
      window.removeEventListener("eromify_credits_updated", fetchCredits);
    };
  }, [status]);

  useEffect(() => {
    function outside(event: Event) {
      if (!headerRef.current?.contains(event.target as Node)) close();
    }
    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const expanded = headerRef.current?.querySelectorAll<HTMLElement>('[aria-expanded="true"]');
        Array.from(expanded ?? []).find(trigger => trigger.getClientRects().length)?.focus();
        close();
      } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", keydown);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", keydown);
      window.removeEventListener("resize", close);
    };
  }, [openSearch]);

  const loginHref = `/login?callbackUrl=${encodeURIComponent(pathname || "/mcp")}`;
  const current = (label: string, href: string) => pathname === href || (label === "Video" && pathname === motion);
  const matches = destinations.filter(([label]) => label.toLowerCase().includes(query.trim().toLowerCase()));
  const renderLinks = (links: string[][]) => links.map(([label, href]) => (
    <Link key={href} href={href} onClick={() => { close(); searchRef.current?.close(); }}
      aria-current={pathname === href ? "page" : undefined}>{label}</Link>
  ));

  return (
    <header className={styles.header} ref={headerRef}>
      <Link href="/" aria-label="Higsfield home" onClick={close}>
        <Image src="/higsfield.png" alt="" width={28} height={28} className={styles.logo} priority unoptimized />
      </Link>
      <nav aria-label="Primary" className={styles.primary}>
        {primary.map(([label, href]) => {
          if (label === "Image") {
            return (
              <div key={label} className={`${styles.item} ${styles.imageItem}`}
                onPointerEnter={e => { if (e.pointerType === "mouse") setPanel("Image"); }}
                onPointerLeave={e => { if (e.pointerType === "mouse" && panel === "Image") close(); }}
                onBlur={e => { if (panel === "Image" && !e.currentTarget.contains(e.relatedTarget)) close(); }}>
                <Link href={href} onClick={close} aria-current={pathname === "/ai/image" ? "page" : undefined}
                  aria-expanded={panel === "Image"} aria-controls="image-navigation"
                  onKeyDown={e => {
                    if (e.key !== "ArrowDown") return;
                    e.preventDefault();
                    setPanel("Image");
                    requestAnimationFrame(() => headerRef.current?.querySelector<HTMLAnchorElement>("#image-navigation a")?.focus());
                  }}>
                  {label}
                </Link>
                <button type="button" aria-label="Image tools" aria-expanded={panel === "Image"}
                  aria-controls="image-navigation" onClick={() => toggle("Image")}>
                  <ChevronDown size={14} />
                </button>
                <ImageNavPanel open={panel === "Image"} onNavigate={close} />
              </div>
            );
          }
          const dropdown = label === "MCP" || label === "Video";
          return (
            <div key={label} className={styles.item}
              onPointerEnter={e => { if (dropdown && e.pointerType === "mouse") setPanel(label); }}
              onPointerLeave={() => { if (dropdown && panel === label) close(); }}>
              {href ? (
                <Link href={href} aria-current={current(label, href) ? "page" : undefined}
                  aria-expanded={dropdown ? panel === label : undefined}
                  onKeyDown={e => {
                    if (dropdown && e.key === "ArrowDown") { e.preventDefault(); setPanel(label); }
                  }} onClick={close}>
                  {label}{label === "Studios" && <span className={styles.badge}>New</span>}
                </Link>
              ) : <span aria-disabled="true" title={label + " is unavailable"}>{label}</span>}
              {panel === label && dropdown && (
                <div className={label === "MCP" ? styles.providers : styles.popover}>
                  {label === "MCP" ? <McpNavDropdown onNavigate={close}/> :
                    renderLinks([["Create video", href], ["Motion Control", motion]])}
                </div>
              )}
            </div>
          );
        })}
        <div className={styles.item}>
          <button aria-expanded={panel === "more"} onClick={() => toggle("more")}>More</button>
          {panel === "more" && <div className={styles.popover}>{renderLinks([...primary.slice(7).filter(([, href]) => href), ...extra])}</div>}
        </div>
      </nav>
      <button aria-label="Search" title="Search (⌘/Ctrl K)" onClick={openSearch}><Search size={17}/></button>
      <div className={styles.actions}>
        <button className={styles.language} aria-label="Language" aria-expanded={panel === "language"}
          onClick={() => toggle("language")}><Languages size={17}/></button>
        <Link href={enterprise} className={styles.enterprise} onClick={close}><Building2 size={16}/>Enterprise</Link>
        <Link href="/pricing" aria-current={pathname === "/pricing" ? "page" : undefined} className={styles.price} onClick={close}><Tag size={15} fill="currentColor"/>Pricing</Link>
        {session?.user ? <>
          {credits !== null && <Link href="/pricing" className={styles.balance} onClick={close} title="Credits">
            <Zap size={14}/>{(pathname === motion ? Math.floor(credits / 100) : credits).toLocaleString()}</Link>}
          <button aria-label="Account menu" aria-expanded={panel === "account"} onClick={() => toggle("account")}><UserRound size={18}/></button>
        </> : <Link className={styles.start} href={loginHref} onClick={close}>Get started</Link>}
        <button className={styles.mobile} aria-label={panel === "mobile" ? "Close navigation" : "Open navigation"}
          aria-expanded={panel === "mobile"} onClick={() => toggle("mobile")}>
          {panel === "mobile" ? <X size={18}/> : <Menu size={18}/>}
        </button>
      </div>
      {panel === "language" && <div className={styles.popover}><p><Check size={15}/>English</p></div>}
      {panel === "account" && session?.user && <div className={styles.popover}>
        <p>{session.user.name || "Higsfield Account"}</p><small>{session.user.email}</small>
        {renderLinks([["My gallery", "/galary"], ["MCP API keys", "/mcp-keys"], ["Credits & plans", "/pricing"]])}
        <button onClick={() => { close(); void signOut(); }}><LogOut size={15}/>Log out</button>
      </div>}
      {panel === "mobile" && <nav aria-label="Mobile navigation" className={styles.popover}>
        {renderLinks(destinations)}
      </nav>}
      <dialog ref={searchRef} className={styles.search} aria-label="Search Higsfield"
        onClick={e => { if (e.target === e.currentTarget) searchRef.current?.close(); }}>
        <div>
          <label><Search size={18}/><input autoFocus aria-label="Search tools and pages" placeholder="Search tools and pages"
            value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") searchRef.current?.querySelector("a")?.click(); }}/>
            <button aria-label="Close search" onClick={() => searchRef.current?.close()}><X size={18}/></button>
          </label>
          {matches.length ? renderLinks(matches) : <p>No matches found</p>}
        </div>
      </dialog>
    </header>
  );
}
