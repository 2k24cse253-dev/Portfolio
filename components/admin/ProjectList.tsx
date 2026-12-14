"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Project } from "@/data/content";

export default function ProjectList({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function api(path: string, method: string, body?: unknown) {
    setBusyId("…");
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
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("Network error");
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function move(index: number, delta: number) {
    const ids = projects.map((p) => p.id);
    const target = index + delta;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await api("/api/admin/projects/reorder", "POST", { ids });
  }

  async function toggleFeatured(project: Project) {
    await api(`/api/admin/projects/${project.id}`, "PUT", {
      ...project,
      featured: !project.featured,
    });
  }

  async function remove(project: Project) {
    if (
      !window.confirm(
        `Delete "${project.title}"? This cannot be undone.`,
      )
    ) {
      return;
    }
    await api(`/api/admin/projects/${project.id}`, "DELETE");
  }

  return (
    <div className="mt-6">
      {error && (
        <p
          className="mb-4 rounded-xl border border-rose/40 bg-rose/10 px-4 py-3 text-sm text-rose-soft"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="space-y-3">
        {projects.map((p, i) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-ink-2/70 px-5 py-4 transition hover:border-rose/30"
          >
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0 || busyId !== null}
                className="text-[10px] text-muted transition hover:text-cream disabled:opacity-30"
                aria-label="Move up"
              >
                ▲
              </button>
              <span className="w-6 text-center text-[10px] font-bold tracking-widest text-rose">
                {String(i + 1).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === projects.length - 1 || busyId !== null}
                className="text-[10px] text-muted transition hover:text-cream disabled:opacity-30"
                aria-label="Move down"
              >
                ▼
              </button>
            </div>

            <div className="min-w-[200px] flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-cream">{p.title}</span>
                {p.featured && (
                  <span className="rounded-full border border-rose/40 bg-rose/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-rose uppercase">
                    Featured
                  </span>
                )}
                {p.upcoming && (
                  <span className="rounded-full border border-amber/40 bg-amber/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber uppercase">
                    Upcoming
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-muted">
                /work/{p.id} · {p.year}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFeatured(p)}
                disabled={busyId !== null}
                className="rounded-full border border-white/15 px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase transition hover:border-rose/40 hover:text-cream disabled:opacity-50"
              >
                {p.featured ? "Unfeature" : "Feature"}
              </button>
              <Link
                href={`/admin/projects/${p.id}`}
                className="rounded-full border border-white/15 px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-cream uppercase transition hover:border-rose/40"
              >
                Edit
              </Link>
              <Link
                href={`/work/${p.id}`}
                target="_blank"
                className="rounded-full border border-white/15 px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase transition hover:border-white/35 hover:text-cream"
              >
                View ↗
              </Link>
              <button
                type="button"
                onClick={() => remove(p)}
                disabled={busyId !== null}
                className="rounded-full border border-rose/30 px-3.5 py-2 text-[11px] font-semibold tracking-[0.12em] text-rose-soft uppercase transition hover:bg-rose/10 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {projects.length === 0 && (
          <p className="rounded-2xl border border-dashed border-white/15 px-5 py-10 text-center text-sm text-muted">
            No projects yet — create the first one.
          </p>
        )}
      </div>
    </div>
  );
}
