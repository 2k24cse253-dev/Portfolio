"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { Profile } from "@/data/content";
import type { EducationItem, ExperienceItem, SkillGroup } from "@/lib/store";

const inputCls =
  "w-full rounded-xl border border-white/12 bg-ink-2/80 px-4 py-2.5 text-sm text-cream outline-none transition placeholder:text-muted/60 focus:border-rose/50";
const labelCls =
  "block text-[11px] font-semibold tracking-[0.16em] text-muted uppercase";
const btnGhost =
  "rounded-full border border-white/15 px-4 py-2 text-[11px] font-semibold tracking-[0.14em] text-cream uppercase transition hover:border-rose/40 hover:bg-white/[0.03]";

const tabs = [
  "Profile",
  "Experience",
  "Skills",
  "Achievements",
  "Education",
] as const;
type Tab = (typeof tabs)[number];

const toLines = (v: string[]) => v.join("\n");
const fromLines = (v: string) =>
  v
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

type Initial = {
  profile: Profile;
  experience: ExperienceItem[];
  skills: SkillGroup[];
  achievements: string[];
  education: EducationItem[];
};

export default function ContentEditor({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("Profile");
  const [profile, setProfile] = useState<Profile>(initial.profile);
  const [experience, setExperience] = useState(initial.experience);
  const [skills, setSkills] = useState(initial.skills);
  const [achievements, setAchievements] = useState(initial.achievements);
  const [education, setEducation] = useState(initial.education);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);

  function setProfileField<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  async function uploadPhoto(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setStatus("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setStatus(data?.error ?? "Upload failed");
        return;
      }
      setProfileField("photo", data.url);
    } catch {
      setStatus("Upload failed — network error");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          experience,
          skills,
          achievements,
          education,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setStatus(data?.error ?? "Save failed");
        return;
      }
      setStatus("Saved ✓ — changes are live");
      router.refresh();
    } catch {
      setStatus("Save failed — network error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.24em] text-rose uppercase">
            Manage
          </p>
          <h1 className="display mt-2 text-3xl text-cream">Site content</h1>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving || uploading}
          className="display rounded-full bg-rose px-7 py-3 text-xs tracking-[0.16em] text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>

      {status && (
        <p
          className={`mt-4 rounded-xl px-4 py-3 text-sm ${
            status.includes("✓")
              ? "border border-rose/30 bg-rose/10 text-cream"
              : "border border-rose/40 bg-rose/10 text-rose-soft"
          }`}
          role="status"
        >
          {status}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase transition ${
              tab === t
                ? "bg-rose/15 text-cream shadow-[inset_0_0_0_1px_rgba(255,45,85,0.35)]"
                : "border border-white/12 text-muted hover:text-cream"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-5">
        {tab === "Profile" && (
          <>
            <section className="glass rounded-2xl border border-white/10 p-6">
              <h2 className="display text-sm tracking-[0.16em] text-cream">
                Identity
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Full name</label>
                  <input
                    className={`${inputCls} mt-2`}
                    value={profile.name}
                    onChange={(e) => {
                      setProfileField("name", e.target.value);
                      setProfileField("firstName", e.target.value.split(" ")[0] ?? "");
                    }}
                  />
                </div>
                <div>
                  <label className={labelCls}>First name</label>
                  <input
                    className={`${inputCls} mt-2`}
                    value={profile.firstName}
                    onChange={(e) => setProfileField("firstName", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Location</label>
                  <input
                    className={`${inputCls} mt-2`}
                    value={profile.location}
                    onChange={(e) => setProfileField("location", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Open to</label>
                  <input
                    className={`${inputCls} mt-2`}
                    value={profile.openTo}
                    onChange={(e) => setProfileField("openTo", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Tagline (homepage)</label>
                  <textarea
                    rows={2}
                    className={`${inputCls} mt-2 resize-y`}
                    value={profile.tagline}
                    onChange={(e) => setProfileField("tagline", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Summary (about + home)</label>
                  <textarea
                    rows={3}
                    className={`${inputCls} mt-2 resize-y`}
                    value={profile.summary}
                    onChange={(e) => setProfileField("summary", e.target.value)}
                  />
                </div>
                <div>
                  <label className={labelCls}>Roles — one per line</label>
                  <textarea
                    rows={3}
                    className={`${inputCls} mt-2 resize-y`}
                    value={toLines(profile.roles)}
                    onChange={(e) => setProfileField("roles", fromLines(e.target.value))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Marquee words — one per line</label>
                  <textarea
                    rows={5}
                    className={`${inputCls} mt-2 resize-y`}
                    value={toLines(profile.marquee)}
                    onChange={(e) =>
                      setProfileField("marquee", fromLines(e.target.value))
                    }
                  />
                </div>
              </div>
            </section>

            <section className="glass rounded-2xl border border-white/10 p-6">
              <h2 className="display text-sm tracking-[0.16em] text-cream">
                Contact &amp; links
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["email", "Email"],
                    ["phone", "Phone"],
                    ["linkedin", "LinkedIn URL"],
                    ["linkedinLabel", "LinkedIn label"],
                    ["behance", "Behance URL"],
                    ["behanceLabel", "Behance label"],
                  ] as [keyof Profile, string][]
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className={labelCls}>{label}</label>
                    <input
                      className={`${inputCls} mt-2`}
                      value={String(profile[key] ?? "")}
                      onChange={(e) =>
                        setProfileField(key, e.target.value as Profile[typeof key])
                      }
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="glass rounded-2xl border border-white/10 p-6">
              <h2 className="display text-sm tracking-[0.16em] text-cream">
                Photo &amp; stats
              </h2>
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    className={`${inputCls} max-w-md flex-1`}
                    value={profile.photo}
                    onChange={(e) => setProfileField("photo", e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => photoInput.current?.click()}
                    disabled={uploading}
                    className={btnGhost}
                  >
                    {uploading ? "Uploading…" : "Upload photo"}
                  </button>
                  <input
                    ref={photoInput}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => uploadPhoto(e.target.files?.[0])}
                  />
                </div>

                {profile.stats.map((s, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-3">
                    <input
                      className={`${inputCls} w-28`}
                      placeholder="Value"
                      value={s.value}
                      onChange={(e) => {
                        const next = [...profile.stats];
                        next[i] = { ...s, value: e.target.value };
                        setProfileField("stats", next);
                      }}
                    />
                    <input
                      className={`${inputCls} flex-1`}
                      placeholder="Label"
                      value={s.label}
                      onChange={(e) => {
                        const next = [...profile.stats];
                        next[i] = { ...s, label: e.target.value };
                        setProfileField("stats", next);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProfileField(
                          "stats",
                          profile.stats.filter((_, j) => j !== i),
                        )
                      }
                      className="text-[11px] font-semibold text-muted uppercase hover:text-rose-soft"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setProfileField("stats", [
                      ...profile.stats,
                      { value: "", label: "" },
                    ])
                  }
                  className={btnGhost}
                >
                  + Add stat
                </button>
              </div>
            </section>
          </>
        )}

        {tab === "Experience" && (
          <section className="glass rounded-2xl border border-white/10 p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="display text-sm tracking-[0.16em] text-cream">
                Experience
              </h2>
              <button
                type="button"
                onClick={() =>
                  setExperience([
                    ...experience,
                    { role: "", company: "", period: "", points: [] },
                  ])
                }
                className={btnGhost}
              >
                + Add job
              </button>
            </div>
            <div className="mt-5 space-y-4">
              {experience.map((job, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-white/10 bg-ink-2/50 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-rose uppercase">
                      Job {i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setExperience(experience.filter((_, j) => j !== i))
                      }
                      className="text-[11px] font-semibold text-muted uppercase hover:text-rose-soft"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <input
                      className={inputCls}
                      placeholder="Role"
                      value={job.role}
                      onChange={(e) => {
                        const next = [...experience];
                        next[i] = { ...job, role: e.target.value };
                        setExperience(next);
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Company"
                      value={job.company}
                      onChange={(e) => {
                        const next = [...experience];
                        next[i] = { ...job, company: e.target.value };
                        setExperience(next);
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Period"
                      value={job.period}
                      onChange={(e) => {
                        const next = [...experience];
                        next[i] = { ...job, period: e.target.value };
                        setExperience(next);
                      }}
                    />
                  </div>
                  <textarea
                    rows={3}
                    className={`${inputCls} mt-3 resize-y`}
                    placeholder="Bullet points — one per line"
                    value={toLines(job.points)}
                    onChange={(e) => {
                      const next = [...experience];
                      next[i] = { ...job, points: fromLines(e.target.value) };
                      setExperience(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "Skills" && (
          <section className="glass rounded-2xl border border-white/10 p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="display text-sm tracking-[0.16em] text-cream">
                Skills
              </h2>
              <button
                type="button"
                onClick={() =>
                  setSkills([...skills, { category: "", items: [] }])
                }
                className={btnGhost}
              >
                + Add group
              </button>
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {skills.map((group, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-white/10 bg-ink-2/50 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-rose uppercase">
                      Group {i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSkills(skills.filter((_, j) => j !== i))
                      }
                      className="text-[11px] font-semibold text-muted uppercase hover:text-rose-soft"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    className={`${inputCls} mt-3`}
                    placeholder="Category"
                    value={group.category}
                    onChange={(e) => {
                      const next = [...skills];
                      next[i] = { ...group, category: e.target.value };
                      setSkills(next);
                    }}
                  />
                  <textarea
                    rows={5}
                    className={`${inputCls} mt-2 resize-y`}
                    placeholder="Items — one per line"
                    value={toLines(group.items)}
                    onChange={(e) => {
                      const next = [...skills];
                      next[i] = { ...group, items: fromLines(e.target.value) };
                      setSkills(next);
                    }}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "Achievements" && (
          <section className="glass rounded-2xl border border-white/10 p-6">
            <h2 className="display text-sm tracking-[0.16em] text-cream">
              Achievements — one per line
            </h2>
            <textarea
              rows={8}
              className={`${inputCls} mt-4 resize-y`}
              value={toLines(achievements)}
              onChange={(e) => setAchievements(fromLines(e.target.value))}
            />
          </section>
        )}

        {tab === "Education" && (
          <section className="glass rounded-2xl border border-white/10 p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="display text-sm tracking-[0.16em] text-cream">
                Education
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEducation([...education, { degree: "", school: "", period: "" }])
                }
                className={btnGhost}
              >
                + Add
              </button>
            </div>
            <div className="mt-5 space-y-4">
              {education.map((e, i) => (
                <div
                  key={i}
                  className="grid gap-3 rounded-xl border border-white/10 bg-ink-2/50 p-4 sm:grid-cols-[1fr_1fr_160px_auto]"
                >
                  <input
                    className={inputCls}
                    placeholder="Degree"
                    value={e.degree}
                    onChange={(ev) => {
                      const next = [...education];
                      next[i] = { ...e, degree: ev.target.value };
                      setEducation(next);
                    }}
                  />
                  <input
                    className={inputCls}
                    placeholder="School"
                    value={e.school}
                    onChange={(ev) => {
                      const next = [...education];
                      next[i] = { ...e, school: ev.target.value };
                      setEducation(next);
                    }}
                  />
                  <input
                    className={inputCls}
                    placeholder="Period"
                    value={e.period}
                    onChange={(ev) => {
                      const next = [...education];
                      next[i] = { ...e, period: ev.target.value };
                      setEducation(next);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEducation(education.filter((_, j) => j !== i))
                    }
                    className="text-[11px] font-semibold text-muted uppercase hover:text-rose-soft"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="sticky bottom-4 mt-6 flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={saving || uploading}
          className="display rounded-full bg-rose px-8 py-3.5 text-xs tracking-[0.16em] text-white shadow-[0_12px_40px_rgba(255,45,85,0.3)] transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
