"use client";

import { useState } from "react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Something went wrong");
        setStatus("error");
        return;
      }
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Network error");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="mt-8 rounded-2xl border border-rose/30 bg-rose/10 p-6 text-center">
        <p className="display text-lg text-cream">Message sent ✓</p>
        <p className="mt-2 text-sm text-muted">
          Thanks — I&apos;ll get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 text-[11px] font-semibold tracking-[0.16em] text-rose uppercase hover:text-rose-soft"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="text"
          required
          maxLength={120}
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-white/12 bg-ink/60 px-4 py-3 text-sm text-cream placeholder:text-muted/70 outline-none transition focus:border-rose/50"
        />
        <input
          type="email"
          required
          maxLength={200}
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/12 bg-ink/60 px-4 py-3 text-sm text-cream placeholder:text-muted/70 outline-none transition focus:border-rose/50"
        />
      </div>
      <textarea
        required
        maxLength={5000}
        rows={5}
        placeholder="Tell me about the project — timeline, scope, references…"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full resize-y rounded-xl border border-white/12 bg-ink/60 px-4 py-3 text-sm text-cream placeholder:text-muted/70 outline-none transition focus:border-rose/50"
      />
      {status === "error" && (
        <p className="text-sm text-rose-soft" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="display w-full rounded-full bg-rose px-7 py-4 text-xs tracking-[0.16em] text-white transition hover:brightness-110 disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send Message →"}
      </button>
    </form>
  );
}
