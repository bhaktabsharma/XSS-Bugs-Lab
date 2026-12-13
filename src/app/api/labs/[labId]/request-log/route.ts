import { NextRequest, NextResponse } from "next/server";
import { getSessionId } from "@/lib/session";
import { getLastRequestLog } from "@/lib/db";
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
  const entry = getLastRequestLog(sessionId, labId);
  return NextResponse.json({ entry: entry ?? null });
}
