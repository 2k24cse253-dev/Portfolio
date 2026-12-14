import { NextResponse } from "next/server";
import { getSiteData, newId, saveSiteData } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Name, email and message are required" },
      { status: 400 },
    );
  }
  if (name.length > 120 || email.length > 200 || message.length > 5000) {
    return NextResponse.json({ error: "Input too long" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const data = getSiteData();
  data.messages.unshift({
    id: newId("msg"),
    name,
    email,
    message,
    createdAt: new Date().toISOString(),
    read: false,
  });
  saveSiteData(data);

  return NextResponse.json({ ok: true });
}
