import { NextRequest, NextResponse } from "next/server";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// VULNERABLE: this endpoint was added later to let users edit an existing
// status, but never received the same stripTags() treatment the original
// "create" path in /vuln/f6 got — a classic consequence of enforcing
// security per-endpoint instead of centrally.
export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const status = form.get("status") ?? "";
  setSingleStoredValue(sessionId, "F6", "status", status);
  await logVulnRequest(req, "F6", "Update path stored value with NO sanitization", status);
  return NextResponse.redirect(new URL("/vuln/f6", req.url), 303);
}
