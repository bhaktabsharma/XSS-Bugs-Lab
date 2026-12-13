import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionId } from "@/lib/session";
import { getFlag, getProgress, markCompleted } from "@/lib/db";
import { getLabMeta } from "@/lib/labs-data";
import { XP_BY_DIFFICULTY } from "@/lib/labs-data";

const bodySchema = z.object({
  flag: z.string().min(1).max(200),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ labId: string }> }
) {
  const { labId } = await params;
  const lab = getLabMeta(labId);
  if (!lab || !lab.built) {
    return NextResponse.json({ error: "Unknown lab" }, { status: 404 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const sessionId = await getSessionId();
  const progress = getProgress(sessionId, labId);
  const correctFlag = getFlag(labId);

  if (!progress?.exploited) {
    return NextResponse.json(
      {
        correct: false,
        reason:
          "This lab hasn't been exploited yet in this session. Trigger the vulnerability first.",
      },
      { status: 200 }
    );
  }

  const submitted = parsed.data.flag.trim();
  if (submitted !== correctFlag) {
    return NextResponse.json(
      { correct: false, reason: "That flag doesn't match." },
      { status: 200 }
    );
  }

  const alreadyCompleted = !!progress.completed;
  const xp = alreadyCompleted ? 0 : XP_BY_DIFFICULTY[lab.difficulty];
  markCompleted(sessionId, labId, xp);

  return NextResponse.json({ correct: true, xpAwarded: xp });
}
