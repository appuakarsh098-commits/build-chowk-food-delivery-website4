"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail, ShieldCheck, UserRound } from "lucide-react";

export function AdminLoginClient({ configured }: { configured: boolean }) {
  const [name, setName] = useState("Akarsh");
  const [email, setEmail] = useState("appuakarsh098@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Admin sign-in failed.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-lg px-4 pb-20 pt-32 sm:px-6">
      <div className="rounded-[32px] border border-smoke bg-paper p-7 shadow-card sm:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-flame text-white">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight">
          Admin sign in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Sign in with the configured administrator account to manage restaurant
          menu items.
        </p>

        {!configured && (
          <p className="mt-5 rounded-xl bg-gold/20 px-4 py-3 text-sm font-semibold text-ink">
            Admin login is not configured. Set ADMIN_NAME, ADMIN_EMAIL,
            ADMIN_PASSWORD, and a 32-character ADMIN_SESSION_SECRET on the server.
          </p>
        )}

        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
              Admin name
            </span>
            <span className="flex items-center gap-2.5 rounded-2xl border border-smoke bg-cream px-4 py-3.5 focus-within:border-flame">
              <UserRound className="h-4 w-4 text-ink-soft" />
              <input
                autoComplete="username"
                maxLength={100}
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
              Email
            </span>
            <span className="flex items-center gap-2.5 rounded-2xl border border-smoke bg-cream px-4 py-3.5 focus-within:border-flame">
              <Mail className="h-4 w-4 text-ink-soft" />
              <input
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-soft">
              Password
            </span>
            <span className="flex items-center gap-2.5 rounded-2xl border border-smoke bg-cream px-4 py-3.5 focus-within:border-flame">
              <LockKeyhole className="h-4 w-4 text-ink-soft" />
              <input
                type="password"
                autoComplete="current-password"
                maxLength={128}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </span>
          </label>
          {error && (
            <p role="alert" className="rounded-xl bg-[#b03030]/10 px-4 py-3 text-sm font-semibold text-[#b03030]">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy || !configured}
            className="w-full rounded-2xl bg-flame py-4 text-sm font-bold text-white transition-colors hover:bg-flame-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Signing in..." : "Sign in as admin"}
          </button>
        </form>
      </div>
    </section>
  );
}
