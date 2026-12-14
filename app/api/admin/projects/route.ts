import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { parseProject, slugify } from "@/lib/projects";
import { getSiteData, saveSiteData } from "@/lib/store";

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const id = slugify(
    typeof body.id === "string" && body.id
      ? body.id
      : typeof body.title === "string"
        ? body.title
        : "",
  );
  if (!id) {
    return NextResponse.json(
      { error: "Project needs a title or id" },
      { status: 400 },
    );
  }

  const data = getSiteData();
  if (data.projects.some((p) => p.id === id)) {
    return NextResponse.json(
      { error: `Project id "${id}" already exists` },
      { status: 409 },
    );
  }

  data.projects.push(parseProject(body, id));
  saveSiteData(data);

  return NextResponse.json({ ok: true, id });
}
