"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  UtensilsCrossed,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useAuth, useToast } from "./providers";
import { cn } from "@/lib/format";

export function LoginClient({
  next,
  initialMode = "login",
}: {
  next: string;
  initialMode?: "login" | "signup";
}) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { refresh } = useAuth();
  const { push } = useToast();

  const submit = async (
    e?: React.FormEvent,
    submitMode = mode
  ) => {
    e?.preventDefault();
    setError(null);
    setNotice(null);
    setNeedsEmailConfirmation(false);
    setBusy(true);
    try {
      const payload =
        submitMode === "login"
          ? { email, password }
          : { name, email, phone, password };
      const res = await fetch(`/api/auth/${submitMode === "login" ? "login" : "signup"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setNeedsEmailConfirmation(data.code === "email_not_confirmed");
        return;
      }
      if (data.requiresEmailConfirmation) {
        setNotice(
          data.message ??
            "Account created! Please check your email to confirm, then log in."
        );
        setMode("login");
        return;
      }
      await refresh();
      push(`Welcome${data.user?.name ? `, ${data.user.name.split(" ")[0]}` : ""}!`);
      const destination =
        next.startsWith("/") && !next.startsWith("//") ? next : "/";
      router.push(destination || "/");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const resendConfirmation = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/resend-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "The confirmation email could not be sent.");
        return;
      }
      setNotice(data.message);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-4 pb-16 pt-28 sm:px-6 lg:grid-cols-2 lg:px-8">
      {/* Brand panel */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="relative hidden overflow-hidden rounded-[40px] shadow-pop lg:block"
      >
        <div className="relative aspect-[4/5]">
          <Image src="/images/hero.svg" alt="Chowk feast" fill className="object-cover" sizes="50vw" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 text-cream">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-flame text-white">
                <UtensilsCrossed className="h-5 w-5" strokeWidth={2.4} />
              </span>
              <span className="font-display text-3xl font-extrabold tracking-tight">
                chowk<span className="text-flame">.</span>
              </span>
            </div>
            <p className="mt-5 max-w-sm font-display text-3xl font-bold leading-tight">
              The best of your city, one tap away.
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/70">
              Sign in to save addresses, track orders live and unlock member-only
              offers at 500+ restaurants.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="mx-auto w-full max-w-md"
      >
        <h1 className="font-display text-4xl font-extrabold tracking-tight">
          {mode === "login" ? "Welcome back" : "Join the chowk"}
        </h1>
        <p className="mt-2 text-ink-soft">
          {mode === "login"
            ? "Log in to keep ordering your favourites."
            : "Create an account in seconds. Your taste buds will thank you."}
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          {mode === "login"
            ? "Use the email and password you registered with. Name and phone are only used during sign up."
            : "Name and phone can be entered freely. Use a valid email address and a password of at least 6 characters."}
        </p>

        {/* Tabs */}
        <div className="mt-7 grid grid-cols-2 rounded-2xl border border-smoke bg-paper p-1.5">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setError(null);
                setNotice(null);
                setNeedsEmailConfirmation(false);
              }}
              className={cn(
                "rounded-xl py-2.5 text-sm font-bold transition-all",
                mode === m ? "bg-ink text-cream shadow-card" : "text-ink-soft hover:text-ink"
              )}
            >
              {m === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">Full name</span>
                <div className="flex items-center gap-2.5 rounded-2xl border border-smoke bg-paper px-4 py-3.5 focus-within:border-flame">
                  <User className="h-4 w-4 shrink-0 text-ink-soft" />
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    autoComplete="name"
                    maxLength={100}
                    required
                    className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-ink-soft/50"
                  />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">Phone (optional)</span>
                <div className="flex items-center gap-2.5 rounded-2xl border border-smoke bg-paper px-4 py-3.5 focus-within:border-flame">
                  <Phone className="h-4 w-4 shrink-0 text-ink-soft" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    autoComplete="tel"
                    maxLength={40}
                    className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-ink-soft/50"
                  />
                </div>
              </label>
            </>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">Email</span>
            <div className="flex items-center gap-2.5 rounded-2xl border border-smoke bg-paper px-4 py-3.5 focus-within:border-flame">
              <Mail className="h-4 w-4 shrink-0 text-ink-soft" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-ink-soft/50"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">Password</span>
            <div className="flex items-center gap-2.5 rounded-2xl border border-smoke bg-paper px-4 py-3.5 focus-within:border-flame">
              <Lock className="h-4 w-4 shrink-0 text-ink-soft" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "Minimum 6 characters" : "Your password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                minLength={mode === "signup" ? 6 : undefined}
                maxLength={128}
                required
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-ink-soft/50"
              />
            </div>
          </label>

          {error && (
            <p className="rounded-xl bg-[#b03030]/10 px-4 py-3 text-sm font-semibold text-[#b03030]">
              {error}
            </p>
          )}

          {needsEmailConfirmation && mode === "login" && (
            <button
              type="button"
              onClick={resendConfirmation}
              disabled={busy}
              className="text-sm font-bold text-flame underline-offset-4 hover:underline disabled:opacity-60"
            >
              Resend confirmation email
            </button>
          )}

          {notice && (
            <p className="rounded-xl bg-leaf/15 px-4 py-3 text-sm font-semibold text-leaf">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-flame py-4 text-sm font-bold text-white shadow-pop transition-all hover:bg-flame-deep active:scale-[0.98] disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {mode === "login" ? "Log in" : "Create account"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

      </motion.div>
    </div>
  );
}
