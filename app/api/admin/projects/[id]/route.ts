import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { parseProject } from "@/lib/projects";
import { getSiteData, saveSiteData } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Props) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const data = getSiteData();
  const index = data.projects.findIndex((p) => p.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  data.projects[index] = parseProject(body, id);
  saveSiteData(data);

  return NextResponse.json({ ok: true, id });
}

export async function DELETE(_req: Request, { params }: Props) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const data = getSiteData();
  if (!data.projects.some((p) => p.id === id)) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  data.projects = data.projects.filter((p) => p.id !== id);
  for (const p of data.projects) {
    if (p.nextId === id) p.nextId = undefined;
  }
  saveSiteData(data);

  return NextResponse.json({ ok: true });
}
