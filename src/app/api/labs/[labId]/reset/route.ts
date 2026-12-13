import { NextRequest, NextResponse } from "next/server";
import { getSessionId } from "@/lib/session";
import { resetLab } from "@/lib/db";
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
  resetLab(sessionId, labId);
  return NextResponse.json({ reset: true });
}
