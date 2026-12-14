import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

type Props = { params: Promise<{ path: string[] }> };

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  avif: "image/avif",
};

export async function GET(_req: Request, { params }: Props) {
  const { path: parts } = await params;

  const safeParts = parts
    .map((p) => p.replace(/[^a-zA-Z0-9._-]/g, ""))
    .filter((p) => p && p !== "." && p !== "..");

  if (safeParts.length === 0) {
    return new NextResponse("Not found", { status: 404 });
  }

  const filePath = path.join(process.cwd(), "public", "uploads", ...safeParts);
  const root = path.join(process.cwd(), "public", "uploads");
  if (!filePath.startsWith(root + path.sep)) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return new NextResponse("Not found", { status: 404 });
  }

  const ext = (path.extname(filePath).slice(1) || "jpg").toLowerCase();
  const type = MIME[ext] ?? "application/octet-stream";
  const data = fs.readFileSync(filePath);

  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
