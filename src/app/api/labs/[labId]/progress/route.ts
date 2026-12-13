import { NextRequest, NextResponse } from "next/server";
import { getSessionId } from "@/lib/session";
import { getProgress } from "@/lib/db";
import { getLabMeta } from "@/lib/labs-data";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ labId: string }> }
) {
  const { labId } = await params;
  const lab = getLabMeta(labId);
  if (!lab || !lab.built) {
    return NextResponse.json({ error: "Unknown lab" }, { status: 404 });
  }

  const sessionId = await getSessionId();
  const progress = getProgress(sessionId, labId);
  return NextResponse.json({
    exploited: !!progress?.exploited,
    completed: !!progress?.completed,
    hintsUsed: progress?.hints_used ?? 0,
  });
}
