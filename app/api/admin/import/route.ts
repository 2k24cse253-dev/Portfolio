import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSiteData, saveSiteData, type SiteData } from "@/lib/store";

export async function PUT(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as Partial<SiteData> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const current = getSiteData();
  const imported: SiteData = {
    ...current,
    ...(body.profile ? { profile: { ...current.profile, ...body.profile } } : {}),
    ...(Array.isArray(body.experience) ? { experience: body.experience } : {}),
    ...(Array.isArray(body.projects) ? { projects: body.projects } : {}),
    ...(Array.isArray(body.skills) ? { skills: body.skills } : {}),
    ...(Array.isArray(body.achievements)
      ? { achievements: body.achievements }
      : {}),
    ...(Array.isArray(body.education) ? { education: body.education } : {}),
    messages: current.messages,
  };

  saveSiteData(imported);
  return NextResponse.json({ ok: true });
}
