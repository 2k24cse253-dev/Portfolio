import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSiteData, saveSiteData } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Props) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as { read?: unknown } | null;
  if (!body || typeof body.read !== "boolean") {
    return NextResponse.json({ error: "read boolean required" }, { status: 400 });
  }

  const data = getSiteData();
  const message = data.messages.find((m) => m.id === id);
  if (!message) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  message.read = body.read;
  saveSiteData(data);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Props) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const data = getSiteData();
  if (!data.messages.some((m) => m.id === id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  data.messages = data.messages.filter((m) => m.id !== id);
  saveSiteData(data);
  return NextResponse.json({ ok: true });
}
