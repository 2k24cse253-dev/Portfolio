import type { Project, GalleryImage, ProjectSection } from "@/data/content";

type Input = Record<string, unknown>;

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function parseSections(v: unknown): ProjectSection[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === "object")
    .map((s) => ({ heading: str(s.heading), body: str(s.body) }))
    .filter((s) => s.heading || s.body);
}

function parseGallery(v: unknown): GalleryImage[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((g): g is Record<string, unknown> => Boolean(g) && typeof g === "object")
    .map((g) => ({
      src: str(g.src),
      ...(str(g.caption) ? { caption: str(g.caption) } : {}),
      ...(g.span === "wide" || g.span === "tall"
        ? { span: g.span as "wide" | "tall" }
        : {}),
    }))
    .filter((g) => g.src);
}

export function parseProject(input: Input, id: string): Project {
  return {
    id,
    title: str(input.title),
    subtitle: str(input.subtitle),
    tags: strArr(input.tags),
    year: str(input.year),
    description: str(input.description),
    points: strArr(input.points),
    image: str(input.image) || undefined,
    prototypeUrl: str(input.prototypeUrl) || undefined,
    featured: Boolean(input.featured),
    role: str(input.role) || undefined,
    tools: strArr(input.tools).length ? strArr(input.tools) : undefined,
    duration: str(input.duration) || undefined,
    challenge: str(input.challenge) || undefined,
    approach: str(input.approach) || undefined,
    outcomes: strArr(input.outcomes).length ? strArr(input.outcomes) : undefined,
    sections: parseSections(input.sections).length
      ? parseSections(input.sections)
      : undefined,
    gallery: parseGallery(input.gallery).length
      ? parseGallery(input.gallery)
      : undefined,
    nextId: str(input.nextId) || undefined,
    upcoming: Boolean(input.upcoming),
    pdfUrl: str(input.pdfUrl) || undefined,
  };
}
