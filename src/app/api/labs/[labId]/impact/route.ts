import { NextRequest, NextResponse } from "next/server";
import { getSessionId } from "@/lib/session";
import { getFlag, markExploited } from "@/lib/db";
import { getLabMeta } from "@/lib/labs-data";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ labId: string }> }
) {
  const { labId } = await params;
  const lab = getLabMeta(labId);
  if (!lab || !lab.built) {
    return NextResponse.json({ error: "Unknown lab" }, { status: 404 });
  }

  const sessionId = await getSessionId();
  markExploited(sessionId, labId);
  const flag = getFlag(labId);

  return NextResponse.json({
    exploited: true,
    flag,
    message: "XSS confirmed. Copy this flag and submit it on the lab page.",
  });
}
