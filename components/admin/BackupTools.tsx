"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export default function BackupTools() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function exportJson() {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/admin/export");
      if (!res.ok) {
        setStatus("Export failed");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "site.json";
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Downloaded site.json ✓");
    } catch {
      setStatus("Export failed — network error");
    } finally {
      setBusy(false);
    }
  }

  async function importJson(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setStatus("");
    try {
      const text = await file.text();
      JSON.parse(text);
      const res = await fetch("/api/admin/import", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: text,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setStatus(data?.error ?? "Import failed");
        return;
      }
      setStatus("Imported ✓ — content updated");
      router.refresh();
    } catch {
      setStatus("Import failed — invalid file");
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <section className="glass mt-6 rounded-2xl border border-white/10 p-6">
      <h2 className="display text-sm tracking-[0.16em] text-cream">
        Backup &amp; restore
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Content lives in <code className="text-rose-soft">data/site.json</code>. On
        ephemeral hosts edits reset on redeploy — export the file and commit it to
        git to keep changes permanently.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={exportJson}
          disabled={busy}
          className="rounded-full border border-white/15 px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-cream uppercase transition hover:border-rose/40 disabled:opacity-60"
        >
          Export site.json ↓
        </button>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={busy}
          className="rounded-full border border-white/15 px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] text-cream uppercase transition hover:border-rose/40 disabled:opacity-60"
        >
          Import site.json ↑
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => importJson(e.target.files?.[0])}
        />
      </div>
      {status && (
        <p className="mt-4 text-sm text-rose-soft" role="status">
          {status}
        </p>
      )}
    </section>
  );
}
