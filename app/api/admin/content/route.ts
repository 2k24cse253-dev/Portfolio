import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSiteData, saveSiteData } from "@/lib/store";

type Input = Record<string, unknown>;

const isObj = (v: unknown): v is Input =>
  Boolean(v) && typeof v === "object" && !Array.isArray(v);

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

export async function PUT(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as Input | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const data = getSiteData();

  if (isObj(body.profile)) {
    const p = body.profile;
    const current = data.profile;
    data.profile = {
      ...current,
      name: str(p.name, current.name),
      firstName: str(p.firstName, current.firstName),
      roles: strArr(p.roles).length ? strArr(p.roles) : current.roles,
      tagline: str(p.tagline, current.tagline),
      location: str(p.location, current.location),
      openTo: str(p.openTo, current.openTo),
      phone: str(p.phone, current.phone),
      email: str(p.email, current.email),
      linkedin: str(p.linkedin, current.linkedin),
      linkedinLabel: str(p.linkedinLabel, current.linkedinLabel),
      behance: str(p.behance, current.behance),
      behanceLabel: str(p.behanceLabel, current.behanceLabel),
      photo: str(p.photo, current.photo),
      summary: str(p.summary, current.summary),
      stats: Array.isArray(p.stats)
        ? p.stats
            .filter(isObj)
            .map((s) => ({
              value: str(s.value),
              label: str(s.label),
            }))
            .filter((s) => s.value || s.label)
        : current.stats,
      marquee: strArr(p.marquee).length ? strArr(p.marquee) : current.marquee,
    };
  }

  if (Array.isArray(body.experience)) {
    data.experience = body.experience
      .filter(isObj)
      .map((e) => ({
        role: str(e.role),
        company: str(e.company),
        period: str(e.period),
        points: strArr(e.points),
      }))
      .filter((e) => e.role || e.company);
  }

  if (Array.isArray(body.skills)) {
    data.skills = body.skills
      .filter(isObj)
      .map((s) => ({
        category: str(s.category),
        items: strArr(s.items),
      }))
      .filter((s) => s.category);
  }

  if (Array.isArray(body.achievements)) {
    data.achievements = strArr(body.achievements);
  }

  if (Array.isArray(body.education)) {
    data.education = body.education
      .filter(isObj)
      .map((e) => ({
        degree: str(e.degree),
        school: str(e.school),
        period: str(e.period),
      }))
      .filter((e) => e.degree);
  }

  saveSiteData(data);
  return NextResponse.json({ ok: true });
}
