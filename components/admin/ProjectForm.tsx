"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Project } from "@/data/content";

const inputCls =
  "w-full rounded-xl border border-white/12 bg-ink-2/80 px-4 py-2.5 text-sm text-cream outline-none transition placeholder:text-muted/60 focus:border-rose/50";
const labelCls =
  "block text-[11px] font-semibold tracking-[0.16em] text-muted uppercase";
const btnGhost =
  "rounded-full border border-white/15 px-4 py-2 text-[11px] font-semibold tracking-[0.14em] text-cream uppercase transition hover:border-rose/40 hover:bg-white/[0.03]";

function emptyProject(): Project {
  return {
    id: "",
    title: "",
    subtitle: "",
    tags: [],
    year: String(new Date().getFullYear()),
    description: "",
    points: [],
    featured: false,
    upcoming: false,
  };
}

function toLines(value: string[]): string {
  return value.join("\n");
}

function fromLines(value: string): string[] {
  return value
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

type Option = { id: string; title: string };

export default function ProjectForm({
  mode,
  initial,
  allProjects = [],
}: {
  mode: "create" | "edit";
  initial?: Project;
  allProjects?: Option[];
}) {
  const router = useRouter();
  const [p, setP] = useState<Project>(initial ?? emptyProject());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const imageInput = useRef<HTMLInputElement>(null);

  function set<K extends keyof Project>(key: K, value: Project[K]) {
    setP((prev) => ({ ...prev, [key]: value }));
  }

  async function uploadFile(file: File): Promise<string | null> {
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Upload failed");
        return null;
      }
      return data.url as string;
    } catch {
      setError("Upload failed — network error");
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function onImageChange(file: File | undefined) {
    if (!file) return;
    const url = await uploadFile(file);
    if (url) set("image", url);
  }

  async function onGalleryUpload(index: number, file: File | undefined) {
    if (!file) return;
    const url = await uploadFile(file);
    if (!url) return;
    const gallery = [...(p.gallery ?? [])];
    gallery[index] = { ...gallery[index], src: url };
    set("gallery", gallery);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(
        mode === "create"
          ? "/api/admin/projects"
          : `/api/admin/projects/${initial!.id}`,
        {
          method: mode === "create" ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(p),
        },
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Save failed");
        return;
      }
      router.push("/admin/projects");
      router.refresh();
    } catch {
      setError("Save failed — network error");
    } finally {
      setSaving(false);
    }
  }

  const sections = p.sections ?? [];
  const gallery = p.gallery ?? [];
  const others = allProjects.filter((o) => o.id !== initial?.id);

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.24em] text-rose uppercase">
            {mode === "create" ? "New project" : "Edit project"}
          </p>
          <h1 className="display mt-2 text-3xl text-cream">
            {p.title || "Untitled"}
          </h1>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className={btnGhost}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="display rounded-full bg-rose px-7 py-3 text-xs tracking-[0.16em] text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {saving ? "Saving…" : mode === "create" ? "Create project" : "Save changes"}
          </button>
        </div>
      </div>

      {error && (
        <p
          className="rounded-xl border border-rose/40 bg-rose/10 px-4 py-3 text-sm text-rose-soft"
          role="alert"
        >
          {error}
        </p>
      )}

      {/* Basics */}
      <section className="glass rounded-2xl border border-white/10 p-6">
        <h2 className="display text-sm tracking-[0.16em] text-cream">Basics</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="title">
              Title *
            </label>
            <input
              id="title"
              required
              className={`${inputCls} mt-2`}
              value={p.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="id">
              URL id (slug)
            </label>
            <input
              id="id"
              className={`${inputCls} mt-2`}
              value={p.id}
              disabled={mode === "edit"}
              placeholder={mode === "create" ? "auto from title" : p.id}
              onChange={(e) =>
                set(
                  "id",
                  e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                )
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls} htmlFor="subtitle">
              Subtitle *
            </label>
            <input
              id="subtitle"
              required
              className={`${inputCls} mt-2`}
              value={p.subtitle}
              onChange={(e) => set("subtitle", e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="year">
              Year
            </label>
            <input
              id="year"
              className={`${inputCls} mt-2`}
              value={p.year}
              onChange={(e) => set("year", e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="duration">
              Duration
            </label>
            <input
              id="duration"
              className={`${inputCls} mt-2`}
              value={p.duration ?? ""}
              onChange={(e) => set("duration", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls} htmlFor="description">
              Description *
            </label>
            <textarea
              id="description"
              required
              rows={3}
              className={`${inputCls} mt-2 resize-y`}
              value={p.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls} htmlFor="tags">
              Tags — one per line
            </label>
            <textarea
              id="tags"
              rows={2}
              className={`${inputCls} mt-2 resize-y`}
              value={toLines(p.tags)}
              onChange={(e) => set("tags", fromLines(e.target.value))}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-6">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-cream">
            <input
              type="checkbox"
              checked={p.featured}
              onChange={(e) => set("featured", e.target.checked)}
              className="h-4 w-4 accent-[#ff2d55]"
            />
            Featured (homepage / top of work)
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-cream">
            <input
              type="checkbox"
              checked={p.upcoming ?? false}
              onChange={(e) => set("upcoming", e.target.checked)}
              className="h-4 w-4 accent-[#f5a524]"
            />
            Upcoming / coming soon
          </label>
        </div>
      </section>

      {/* Cover image */}
      <section className="glass rounded-2xl border border-white/10 p-6">
        <h2 className="display text-sm tracking-[0.16em] text-cream">
          Cover image
        </h2>
        <div className="mt-5 flex flex-wrap items-start gap-5">
          <div className="relative h-32 w-52 overflow-hidden rounded-xl border border-white/10 bg-ink-3">
            {p.image ? (
              <Image
                src={p.image}
                alt="Cover preview"
                fill
                sizes="208px"
                className="object-cover object-top"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[11px] tracking-[0.16em] text-muted uppercase">
                No image
              </div>
            )}
          </div>
          <div className="flex-1 space-y-3">
            <input
              className={inputCls}
              placeholder="/uploads/… or https://…"
              value={p.image ?? ""}
              onChange={(e) => set("image", e.target.value)}
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => imageInput.current?.click()}
                disabled={uploading}
                className={btnGhost}
              >
                {uploading ? "Uploading…" : "Upload image"}
              </button>
              {p.image && (
                <button
                  type="button"
                  onClick={() => set("image", undefined)}
                  className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase hover:text-rose-soft"
                >
                  Remove
                </button>
              )}
            </div>
            <input
              ref={imageInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => onImageChange(e.target.files?.[0])}
            />
          </div>
        </div>
      </section>

      {/* Case study body */}
      <section className="glass rounded-2xl border border-white/10 p-6">
        <h2 className="display text-sm tracking-[0.16em] text-cream">
          Case study
        </h2>
        <div className="mt-5 grid gap-4">
          <div>
            <label className={labelCls} htmlFor="role">
              Role
            </label>
            <input
              id="role"
              className={`${inputCls} mt-2`}
              value={p.role ?? ""}
              onChange={(e) => set("role", e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="tools">
              Tools &amp; methods — one per line
            </label>
            <textarea
              id="tools"
              rows={2}
              className={`${inputCls} mt-2 resize-y`}
              value={toLines(p.tools ?? [])}
              onChange={(e) => set("tools", fromLines(e.target.value))}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="challenge">
              The challenge
            </label>
            <textarea
              id="challenge"
              rows={3}
              className={`${inputCls} mt-2 resize-y`}
              value={p.challenge ?? ""}
              onChange={(e) => set("challenge", e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="approach">
              Approach
            </label>
            <textarea
              id="approach"
              rows={3}
              className={`${inputCls} mt-2 resize-y`}
              value={p.approach ?? ""}
              onChange={(e) => set("approach", e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="points">
              Key points / summary bullets — one per line
            </label>
            <textarea
              id="points"
              rows={4}
              className={`${inputCls} mt-2 resize-y`}
              value={toLines(p.points)}
              onChange={(e) => set("points", fromLines(e.target.value))}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="outcomes">
              Outcomes — one per line
            </label>
            <textarea
              id="outcomes"
              rows={3}
              className={`${inputCls} mt-2 resize-y`}
              value={toLines(p.outcomes ?? [])}
              onChange={(e) => set("outcomes", fromLines(e.target.value))}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="prototype">
              Prototype URL (Figma etc.)
            </label>
            <input
              id="prototype"
              type="url"
              className={`${inputCls} mt-2`}
              value={p.prototypeUrl ?? ""}
              onChange={(e) => set("prototypeUrl", e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Sections */}
      <section className="glass rounded-2xl border border-white/10 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="display text-sm tracking-[0.16em] text-cream">
            Story sections
          </h2>
          <button
            type="button"
            onClick={() =>
              set("sections", [...sections, { heading: "", body: "" }])
            }
            className={btnGhost}
          >
            + Add section
          </button>
        </div>
        <div className="mt-5 space-y-4">
          {sections.length === 0 && (
            <p className="text-sm text-muted">No sections yet.</p>
          )}
          {sections.map((s, i) => (
            <div
              key={i}
              className="rounded-xl border border-white/10 bg-ink-2/50 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-bold tracking-[0.2em] text-rose uppercase">
                  Section {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    set(
                      "sections",
                      sections.filter((_, j) => j !== i),
                    )
                  }
                  className="text-[11px] font-semibold text-muted uppercase hover:text-rose-soft"
                >
                  Remove
                </button>
              </div>
              <input
                className={`${inputCls} mt-3`}
                placeholder="Heading"
                value={s.heading}
                onChange={(e) => {
                  const next = [...sections];
                  next[i] = { ...s, heading: e.target.value };
                  set("sections", next);
                }}
              />
              <textarea
                rows={3}
                className={`${inputCls} mt-2 resize-y`}
                placeholder="Body text"
                value={s.body}
                onChange={(e) => {
                  const next = [...sections];
                  next[i] = { ...s, body: e.target.value };
                  set("sections", next);
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Gallery */}
      <section className="glass rounded-2xl border border-white/10 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="display text-sm tracking-[0.16em] text-cream">
            Gallery
          </h2>
          <button
            type="button"
            onClick={() =>
              set("gallery", [...gallery, { src: "", caption: "" }])
            }
            className={btnGhost}
          >
            + Add image
          </button>
        </div>
        <div className="mt-5 space-y-4">
          {gallery.length === 0 && (
            <p className="text-sm text-muted">No gallery images yet.</p>
          )}
          {gallery.map((g, i) => (
            <div
              key={i}
              className="flex flex-wrap items-start gap-3 rounded-xl border border-white/10 bg-ink-2/50 p-4"
            >
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-ink-3">
                {g.src && (
                  <Image
                    src={g.src}
                    alt={`Gallery ${i + 1}`}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-[200px] flex-1 space-y-2">
                <input
                  className={inputCls}
                  placeholder="Image URL"
                  value={g.src}
                  onChange={(e) => {
                    const next = [...gallery];
                    next[i] = { ...g, src: e.target.value };
                    set("gallery", next);
                  }}
                />
                <input
                  className={inputCls}
                  placeholder="Caption (optional)"
                  value={g.caption ?? ""}
                  onChange={(e) => {
                    const next = [...gallery];
                    next[i] = { ...g, caption: e.target.value };
                    set("gallery", next);
                  }}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-2 text-[11px] tracking-[0.12em] text-muted uppercase">
                    Span
                    <select
                      className="rounded-lg border border-white/12 bg-ink-2 px-2 py-1.5 text-xs text-cream outline-none"
                      value={g.span ?? ""}
                      onChange={(e) => {
                        const next = [...gallery];
                        next[i] = {
                          ...g,
                          span: (e.target.value || undefined) as
                            | "wide"
                            | "tall"
                            | undefined,
                        };
                        set("gallery", next);
                      }}
                    >
                      <option value="">Normal</option>
                      <option value="wide">Wide</option>
                      <option value="tall">Tall</option>
                    </select>
                  </label>
                  <label className="cursor-pointer text-[11px] font-semibold tracking-[0.14em] text-rose uppercase hover:text-rose-soft">
                    {uploading ? "Uploading…" : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => onGalleryUpload(i, e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "gallery",
                        gallery.filter((_, j) => j !== i),
                      )
                    }
                    className="text-[11px] font-semibold text-muted uppercase hover:text-rose-soft"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PDF download */}
      <section className="glass rounded-2xl border border-white/10 p-6">
        <h2 className="display text-sm tracking-[0.16em] text-cream">
          Project PDF
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Upload the PDF for this project. Visitors will see a
          &quot;Download PDF&quot; button on the project page. Leave empty for no
          button.
        </p>

        <div className="mt-5 space-y-3">
          <input
            className={inputCls}
            placeholder="PDF URL — /uploads/… or https://…"
            value={p.pdfUrl ?? ""}
            onChange={(e) => set("pdfUrl", e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer rounded-full border border-white/15 px-4 py-2 text-[11px] font-semibold tracking-[0.14em] text-cream uppercase transition hover:border-rose/40">
              {uploading ? "Uploading…" : "Upload PDF"}
              <input
                type="file"
                accept="application/pdf,.pdf"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await uploadFile(file);
                  if (url) set("pdfUrl", url);
                  e.target.value = "";
                }}
              />
            </label>
            {p.pdfUrl && (
              <a
                href={p.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-semibold tracking-[0.14em] text-rose uppercase hover:text-rose-soft"
              >
                Preview ↗
              </a>
            )}
            {p.pdfUrl && (
              <button
                type="button"
                onClick={() => set("pdfUrl", undefined)}
                className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase hover:text-rose-soft"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Navigation */}
      <section className="glass rounded-2xl border border-white/10 p-6">
        <h2 className="display text-sm tracking-[0.16em] text-cream">
          Next project link
        </h2>
        <select
          className={`${inputCls} mt-4`}
          value={p.nextId ?? ""}
          onChange={(e) => set("nextId", e.target.value)}
        >
          <option value="">— auto (next in list) —</option>
          {others.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title}
            </option>
          ))}
        </select>
      </section>

      <div className="flex justify-end gap-3 pb-6">
        <button
          type="button"
          onClick={() => router.back()}
          className={btnGhost}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || uploading}
          className="display rounded-full bg-rose px-8 py-3.5 text-xs tracking-[0.16em] text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? "Saving…" : mode === "create" ? "Create project" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
