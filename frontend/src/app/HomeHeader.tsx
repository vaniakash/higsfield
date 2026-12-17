"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { HigsfieldLogo } from "@/components/HigsfieldLogo";
import styles from "./home.module.css";

const menus = [
  {
    label: "AI Image",
    links: [
      ["AI Image Studio", "/ai-image-studio"],
      ["Text to Image", "/tools/creator/text-to-image"],
      ["Image Editor", "/tools/creator/image-editor"],
      ["FLUX Studio", "/eros"],
      ["Face Swap", "/tools/creator/face-swap"],
    ],
  },
  {
    label: "AI Video",
    links: [
      ["Image to Video", "/tools/creator/kling-video"],
      ["Motion Control", "/tools/creator/motion-control"],
    ],
  },
  {
    label: "AI Influencer",
    links: [
      ["Influencer Studio", "/ai-influencer-studio"],
      ["Create an Influencer", "/tools/creator/ai-influencer"],
      ["My Avatars", "/avatar"],
      ["Templates", "/avatar/templates"],
    ],
  },
  {
    label: "Resources",
    links: [
      ["All Tools", "/tools/creator"],
      ["My Gallery", "/galary"],
      ["Claude Integration", "/mcp"],
      ["Blog", "/blog"],
      ["Guides", "/guides"],
      ["Help Center", "/help"],
    ],
  },
];

export function HomeHeader({ credits, studio = false }: { credits?: number; studio?: boolean }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const login = studio ? "/login?callbackUrl=" + encodeURIComponent(pathname) : "/login";
  const [balance, setBalance] = useState<number>();
  const [active, setActive] = useState("");
  const [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!studio || status !== "authenticated") return;
    const controller = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch("/api/user/credits", { signal: controller.signal });
        if (response.ok) setBalance((await response.json()).credits);
      } catch { /* Balance is optional when the service is unavailable. */ }
    };
    void refresh();
    window.addEventListener("credits_updated", refresh);
    window.addEventListener("eromify_credits_updated", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("credits_updated", refresh);
      window.removeEventListener("eromify_credits_updated", refresh);
    };
  }, [studio, status, pathname]);

  useEffect(() => {
    if (mobile) header.current?.querySelector<HTMLButtonElement>("nav button")?.focus();
  }, [mobile]);

  function close() {
    setActive("");
    setMobile(false);
  }

  useEffect(() => {
    if (!active && !mobile) return;
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const trigger = mobile ? '[aria-controls="main-nav"]' : 'button[aria-expanded="true"]';
      header.current?.querySelector<HTMLButtonElement>(trigger)?.focus();
      close();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [active, mobile]);

  return (
    <header ref={header} className={styles.header} data-studio={studio} onClick={e => {
      if ((e.target as Element).closest("a")) close();
    }}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.logo}><HigsfieldLogo className="w-full" priority /></Link>
        <nav id="main-nav" aria-label="Main" data-expanded={mobile} className={styles.nav}>
          {menus.map(({ label, links }) => (
            <div key={label} className="relative">
              <button type="button" aria-expanded={active === label}
                onClick={() => setActive(active === label ? "" : label)}>
                {label}<ChevronDown size={15} />
              </button>
              {active === label && (
                <div className={styles.dropdown}>
                  {links.map(([name, href]) => (
                    <Link key={href} href={href === "/galary" && !session?.user ? "/login?callbackUrl=/galary" : href}>
                      {name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <Link href="/pricing">Pricing</Link>
          {!session?.user && <Link className={styles.mobileLogin} href={login}>Log in</Link>}
        </nav>
        <div className={styles.actions}>
          {session?.user ? (
            <div className="relative">
              <button type="button" className={styles.account} aria-label="Account menu"
                aria-expanded={active === "account"}
                onClick={() => { setMobile(false); setActive(active === "account" ? "" : "account"); }}>
                <UserRound size={19}/>
              </button>
              {active === "account" && (
                <div className={styles.dropdown}>
                  <strong className="block truncate px-3 py-2">{session.user.name || session.user.email}</strong>
                  <Link href="/pricing">{(credits ?? balance)?.toLocaleString()} {(credits ?? balance) != null && "credits · "}Buy credits</Link>
                  <Link href="/galary">My Gallery</Link>
                  <Link href="/mcp-keys">MCP Keys</Link>
                  <button onClick={() => signOut()}>Log out</button>
                </div>
              )}
            </div>
          ) : status !== "loading" && <Link href={login} className={styles.login}>Log in</Link>}
          <Link href={pathname === "/tools/creator" ? "/tools/creator/text-to-image" : "/tools/creator"} className={styles.primary}>
            {studio ? (pathname === "/tools/creator" ? "Create image" : "All tools") : session?.user ? "Open studio" : "Get started"}
          </Link>
          <button type="button" className={styles.menuButton} aria-controls="main-nav"
            aria-expanded={mobile} aria-label={mobile ? "Close navigation" : "Open navigation"}
            onClick={() => { setActive(""); setMobile(!mobile); }}>
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
