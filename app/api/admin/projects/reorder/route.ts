import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSiteData, saveSiteData } from "@/lib/store";

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    ids?: unknown;
  } | null;
  if (!body || !Array.isArray(body.ids)) {
    return NextResponse.json({ error: "ids array required" }, { status: 400 });
  }

  const ids = body.ids.filter((x): x is string => typeof x === "string");
  const data = getSiteData();
  const byId = new Map(data.projects.map((p) => [p.id, p]));

  const ordered = ids
    .map((id) => byId.get(id))
    .filter((p): p is (typeof data.projects)[number] => Boolean(p));
  const remaining = data.projects.filter((p) => !ids.includes(p.id));

  data.projects = [...ordered, ...remaining];
  saveSiteData(data);

  return NextResponse.json({ ok: true });
}
