import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSiteData } from "@/lib/store";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = getSiteData();
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="site.json"',
    },
  });
}
