"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Message } from "@/lib/store";

export default function MessageList({ messages }: { messages: Message[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function api(path: string, method: string, body?: unknown) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(path, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Request failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  }

  if (messages.length === 0) {
    return (
      <p className="mt-6 rounded-2xl border border-dashed border-white/15 px-5 py-12 text-center text-sm text-muted">
        No messages yet — submissions from the contact form land here.
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      {error && (
        <p
          className="rounded-xl border border-rose/40 bg-rose/10 px-4 py-3 text-sm text-rose-soft"
          role="alert"
        >
          {error}
        </p>
      )}
      {messages.map((m) => (
        <article
          key={m.id}
          className={`rounded-2xl border p-5 transition ${
            m.read
              ? "border-white/10 bg-ink-2/50"
              : "border-rose/35 bg-rose/[0.06]"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-cream">{m.name}</span>
                {!m.read && (
                  <span className="rounded-full bg-rose px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                    New
                  </span>
                )}
              </div>
              <a
                href={`mailto:${m.email}`}
                className="mt-0.5 block text-sm text-rose-soft transition hover:text-rose"
              >
                {m.email}
              </a>
            </div>
            <time className="text-[11px] tracking-[0.12em] text-muted uppercase">
              {new Date(m.createdAt).toLocaleString()}
            </time>
          </div>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-muted">
            {m.message}
          </p>

          <div className="mt-4 flex flex-wrap gap-3 border-t border-white/8 pt-4">
            <a
              href={`mailto:${m.email}?subject=Re: your portfolio enquiry`}
              className="rounded-full bg-rose px-4 py-2 text-[11px] font-semibold tracking-[0.14em] text-white transition hover:brightness-110"
            >
              Reply via email →
            </a>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                api(`/api/admin/messages/${m.id}`, "PATCH", { read: !m.read })
              }
              className="rounded-full border border-white/15 px-4 py-2 text-[11px] font-semibold tracking-[0.14em] text-cream uppercase transition hover:border-rose/40 disabled:opacity-50"
            >
              Mark as {m.read ? "unread" : "read"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (window.confirm("Delete this message?")) {
                  api(`/api/admin/messages/${m.id}`, "DELETE");
                }
              }}
              className="rounded-full border border-rose/30 px-4 py-2 text-[11px] font-semibold tracking-[0.14em] text-rose-soft uppercase transition hover:bg-rose/10 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
