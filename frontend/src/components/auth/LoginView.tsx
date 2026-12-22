"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { HigsfieldLogo } from "@/components/HigsfieldLogo";
import styles from "./login.module.css";

const HIGHLIGHTS = [
  "Create consistent AI influencers with reference photos",
  "Generate photos & videos with leading AI models",
  "Connect directly inside Claude, ChatGPT & MCP apps",
] as const;

const CREATOR_AVATARS = [
  "/home/influencer.webp",
  "/avatar/sofia.webp",
  "/avatar/sofiab.webp",
] as const;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const checks = [
    { label: "8+ chars", ok: password.length >= 8 },
    { label: "Uppercase", ok: /[A-Z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
  ];
  const score = checks.filter((c) => c.ok).length;
  const colors = ["bg-red-500", "bg-amber-400", "bg-emerald-500"];

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${
              i < score ? colors[score - 1] : "bg-purple-100"
            }`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {checks.map((c) => (
          <span
            key={c.label}
            className={`flex items-center gap-1 text-[11px] ${
              c.ok ? "font-medium text-emerald-600" : "text-slate-400"
            }`}
          >
            <CheckCircle2 className={`h-3 w-3 ${c.ok ? "opacity-100" : "opacity-40"}`} />
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function safeCallbackUrl(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export function LoginView({ callbackUrl: rawCallbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();
  const callbackUrl = safeCallbackUrl(rawCallbackUrl ?? null);

  const [tab, setTab] = useState<"login" | "signup">("login");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfPw, setShowConfPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirm, setSignupConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearState = () => {
    setMessage(null);
    setErrors({});
  };

  const switchTab = (next: "login" | "signup") => {
    setTab(next);
    setShowPw(false);
    setShowConfPw(false);
    clearState();
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    clearState();
    await signIn("google", { callbackUrl });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    const errs: Record<string, string> = {};
    if (!loginEmail.trim()) errs.loginEmail = "Email is required";
    if (!loginPassword) errs.loginPassword = "Password is required";
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setIsLoading(true);
    const result = await signIn("credentials", {
      email: loginEmail.trim(),
      password: loginPassword,
      redirect: false,
    });
    setIsLoading(false);

    if (result?.error) {
      setMessage({ type: "error", text: "Invalid email or password." });
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    clearState();
    const errs: Record<string, string> = {};
    if (!signupName.trim()) errs.signupName = "Name is required";
    if (!signupEmail.trim()) errs.signupEmail = "Email is required";
    if (signupPassword.length < 8) errs.signupPassword = "Minimum 8 characters";
    if (signupPassword !== signupConfirm) errs.signupConfirm = "Passwords don't match";
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setIsLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: signupName.trim(),
        email: signupEmail.trim(),
        password: signupPassword,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setIsLoading(false);

    if (!res.ok) {
      setMessage({ type: "error", text: data.error || "Registration failed." });
      return;
    }

    const result = await signIn("credentials", {
      email: signupEmail.trim(),
      password: signupPassword,
      redirect: false,
    });
    if (result?.error) {
      setMessage({ type: "success", text: "Account created! Please sign in." });
      setTab("login");
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  const inputClass = (err?: string) =>
    `h-11 w-full rounded-xl border bg-[#fcfbff] pl-10 pr-4 text-sm text-[#181520] placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:ring-4 ${
      err
        ? "border-red-400 focus:border-red-500 focus:ring-red-500/12"
        : "border-[#e2dbf4] hover:border-[#cfc2ee] focus:border-[#7c3aed] focus:ring-[#7c3aed]/12"
    }`;

  const renderEyeButton = (visible: boolean, toggle: () => void) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={visible ? "Hide password" : "Show password"}
      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-[#6d28d9] focus-visible:outline-2 focus-visible:outline-[#7c3aed]"
    >
      {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <div className={styles.root}>
      <div className={styles.split}>
        {/* ── LEFT BRAND PANEL (full split on desktop, compact footer band on mobile) ── */}
        <aside className={`${styles.leftPanel} order-2 lg:order-1`}>
          {/* Desktop logo at top-left */}
          <div className="hidden lg:block">
            <Link
              href="/"
              className="inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7c3aed]"
            >
              <HigsfieldLogo className="w-[156px]" priority />
            </Link>
          </div>

          {/* Center headline & bullets */}
          <div className="mx-auto my-auto max-w-[460px] py-2 lg:mx-0 lg:py-10">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-200/90 bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-[#6d28d9] uppercase shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7c3aed]" aria-hidden="true" />
              Higsfield AI Studio
            </div>

            <h2 className="text-[clamp(2.25rem,4.4vw,3.65rem)] font-bold leading-[1.03] tracking-[-0.045em] text-[#141219]">
              Create. Grow.
              <br />
              <span className={styles.gradientText}>Monetize.</span>
            </h2>

            <p className="mt-4 max-w-[400px] text-[15px] leading-relaxed text-[#5e586d] sm:text-[16px]">
              The all-in-one studio for building AI influencers. Generate photos and video, then
              scale anywhere.
            </p>

            <ul className="mt-7 space-y-3.5">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-3 text-[14.5px] font-medium text-[#2d273c]">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7c3aed] text-white shadow-[0_6px_16px_rgba(124,58,237,0.28)]"
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.8]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom creator avatars row */}
          <div className="mx-auto mt-8 flex items-center gap-3.5 lg:mx-0 lg:mt-0">
            <div className="flex -space-x-2.5">
              {CREATOR_AVATARS.map((src, idx) => (
                <span
                  key={src}
                  className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-white bg-purple-100 shadow-xs"
                >
                  <Image
                    src={src}
                    alt={`AI creator preview ${idx + 1}`}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </span>
              ))}
            </div>
            <p className="text-[13px] font-medium text-[#645d75]">
              Built for creators, brands &amp; studios
            </p>
          </div>
        </aside>

        {/* ── RIGHT FORM PANEL (shows first on mobile so login is immediately visible) ── */}
        <section className={`${styles.rightPanel} order-1 lg:order-2`}>
          <div className={`${styles.fadeUp} w-full max-w-[440px]`}>
            {/* Mobile / tablet logo */}
            <div className="mb-7 flex items-center justify-between lg:hidden">
              <Link href="/" className="inline-flex">
                <HigsfieldLogo className="w-[138px]" priority />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#645d75] transition-colors hover:text-[#6d28d9]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Home
              </Link>
            </div>

            {/* Form heading */}
            <div className="mb-6">
              <h1 className="text-[28px] font-bold tracking-[-0.035em] text-[#141219] sm:text-[32px]">
                {tab === "login" ? "Welcome back" : "Create your account"}
              </h1>
              <p className="mt-1.5 text-[14.5px] text-[#635f70]">
                {tab === "login"
                  ? "Sign in to continue creating."
                  : "Join Higsfield and start creating in seconds."}
              </p>
            </div>

            {/* Rounded white bordered auth card */}
            <div className={`${styles.card} rounded-[22px] p-5 sm:p-7`}>
              {message && (
                <div
                  role="alert"
                  className={`mb-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
                    message.type === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {message.type === "error" ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{message.text}</span>
                </div>
              )}

              {/* Google sign-in */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading || isLoading}
                className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#dfd8f0] bg-white text-sm font-semibold text-[#181520] shadow-xs transition-all hover:border-[#c3b3ea] hover:bg-[#faf7ff] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c3aed]"
              >
                {isGoogleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#7c3aed]" />
                ) : (
                  <GoogleIcon />
                )}
                <span>Continue with Google</span>
              </button>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#ebe5f6]" />
                <span className="text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                  or
                </span>
                <div className="h-px flex-1 bg-[#ebe5f6]" />
              </div>

              {/* Sign in form */}
              {tab === "login" ? (
                <form onSubmit={handleLogin} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-1.5 block text-[13px] font-medium text-[#3b344d]"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass(errors.loginEmail)}
                      />
                    </div>
                    {errors.loginEmail && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3 w-3" />
                        {errors.loginEmail}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-1.5 block text-[13px] font-medium text-[#3b344d]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="login-password"
                        type={showPw ? "text" : "password"}
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className={`${inputClass(errors.loginPassword)} pr-11`}
                      />
                      {renderEyeButton(showPw, () => setShowPw((v) => !v))}
                    </div>
                    {errors.loginPassword && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3 w-3" />
                        {errors.loginPassword}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5 text-[13px]">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[#5c556e] select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-purple-300 accent-[#7c3aed]"
                      />
                      <span>Remember me</span>
                    </label>
                    <Link
                      href="/help"
                      className="font-medium text-[#6d28d9] transition-colors hover:text-[#5b21b6] hover:underline"
                    >
                      Need help?
                    </Link>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || isGoogleLoading}
                    className={`${styles.primaryBtn} mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c3aed]`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Signing in…
                      </>
                    ) : (
                      <>
                        <span>Sign in</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSignup} className="space-y-3.5" noValidate>
                  <div>
                    <label
                      htmlFor="signup-name"
                      className="mb-1.5 block text-[13px] font-medium text-[#3b344d]"
                    >
                      Full name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-name"
                        type="text"
                        autoComplete="name"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder="Your name"
                        className={inputClass(errors.signupName)}
                      />
                    </div>
                    {errors.signupName && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3 w-3" />
                        {errors.signupName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-email"
                      className="mb-1.5 block text-[13px] font-medium text-[#3b344d]"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass(errors.signupEmail)}
                      />
                    </div>
                    {errors.signupEmail && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3 w-3" />
                        {errors.signupEmail}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      className="mb-1.5 block text-[13px] font-medium text-[#3b344d]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-password"
                        type={showPw ? "text" : "password"}
                        autoComplete="new-password"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        className={`${inputClass(errors.signupPassword)} pr-11`}
                      />
                      {renderEyeButton(showPw, () => setShowPw((v) => !v))}
                    </div>
                    <PasswordStrength password={signupPassword} />
                    {errors.signupPassword && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3 w-3" />
                        {errors.signupPassword}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="signup-confirm"
                      className="mb-1.5 block text-[13px] font-medium text-[#3b344d]"
                    >
                      Confirm password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-confirm"
                        type={showConfPw ? "text" : "password"}
                        autoComplete="new-password"
                        value={signupConfirm}
                        onChange={(e) => setSignupConfirm(e.target.value)}
                        placeholder="Re-enter your password"
                        className={`${inputClass(errors.signupConfirm)} pr-11`}
                      />
                      {renderEyeButton(showConfPw, () => setShowConfPw((v) => !v))}
                    </div>
                    {errors.signupConfirm && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3 w-3" />
                        {errors.signupConfirm}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || isGoogleLoading}
                    className={`${styles.primaryBtn} mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c3aed]`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating account…
                      </>
                    ) : (
                      <>
                        <span>Create account</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Terms / policy links */}
              <p className="mt-5 text-center text-[11.5px] leading-relaxed text-[#7c7490]">
                By continuing, you agree to our{" "}
                <Link href="/terms" className="underline underline-offset-2 hover:text-[#6d28d9]">
                  Terms of Service
                </Link>
                ,{" "}
                <Link href="/privacy" className="underline underline-offset-2 hover:text-[#6d28d9]">
                  Privacy Policy
                </Link>
                ,{" "}
                <Link
                  href="/acceptable-use"
                  className="underline underline-offset-2 hover:text-[#6d28d9]"
                >
                  Acceptable Use Policy
                </Link>{" "}
                and{" "}
                <Link
                  href="/content-guidelines"
                  className="underline underline-offset-2 hover:text-[#6d28d9]"
                >
                  Content Guidelines
                </Link>
                .
              </p>
            </div>

            {/* Bottom mode toggle & home link */}
            <div className="mt-6 space-y-2.5 text-center text-[13.5px]">
              <p className="text-[#645d75]">
                {tab === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => switchTab(tab === "login" ? "signup" : "login")}
                  className="font-semibold text-[#6d28d9] transition-colors hover:text-[#5b21b6] hover:underline"
                >
                  {tab === "login" ? "Sign up" : "Sign in"}
                </button>
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#7b738e] transition-colors hover:text-[#6d28d9]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to homepage
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
