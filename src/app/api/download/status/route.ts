// ============================================================
// GET /api/download/status?t=<token>&d=<deviceId>
// Is this device's download pass genuinely active?
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { verifyPassToken } from "@/lib/download-codes";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("t");
  const device = searchParams.get("d");
  const { ok, exp } = verifyPassToken(token, device);
  return NextResponse.json(
    { active: ok, exp: ok ? exp : 0 },
    { headers: { "cache-control": "no-store" } },
  );
}
