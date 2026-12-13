import { NextRequest, NextResponse } from "next/server";
import { getSessionId } from "@/lib/session";
import { incrementHintUsage, getProgress } from "@/lib/db";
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
  const current = getProgress(sessionId, labId);
  if ((current?.hints_used ?? 0) >= 3) {
    return NextResponse.json({ hintsUsed: current?.hints_used ?? 0 });
  }

  incrementHintUsage(sessionId, labId);
  const updated = getProgress(sessionId, labId);
  return NextResponse.json({ hintsUsed: updated?.hints_used ?? 0 });
}
