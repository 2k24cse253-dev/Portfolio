"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Login failed");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grain relative flex min-h-screen items-center justify-center bg-ink px-6">
      <div className="hero-glow pointer-events-none absolute inset-0" />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative z-10 w-full max-w-sm">
        <p className="text-center text-[11px] font-semibold tracking-[0.3em] text-rose uppercase">
          Portfolio
        </p>
        <h1 className="display mt-3 text-center text-4xl text-cream">
          Admin <span className="text-gradient-rose">Dashboard</span>
        </h1>
        <p className="mt-3 text-center text-sm text-muted">
          Sign in to manage projects &amp; content.
        </p>

        <form
          onSubmit={onSubmit}
          className="glass mt-8 rounded-2xl border border-white/10 p-6"
        >
          <label
            htmlFor="password"
            className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
            className="mt-2 w-full rounded-xl border border-white/12 bg-ink-2/80 px-4 py-3 text-cream outline-none transition focus:border-rose/50"
            placeholder="••••••••"
          />
          {error && (
            <p className="mt-3 text-sm text-rose-soft" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary display mt-5 w-full rounded-full px-6 py-3.5 text-xs tracking-[0.16em] text-white disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in →"}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] tracking-[0.14em] text-muted/70 uppercase">
          Set ADMIN_PASSWORD to change the password
        </p>
      </div>
    </main>
  );
}
