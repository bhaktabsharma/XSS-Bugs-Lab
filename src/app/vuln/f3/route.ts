import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { getSingleStoredValue, setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// VULNERABLE FILTER: strips four specific event-handler attribute names —
// but there are dozens of others (ontoggle, onfocus, onanimationstart,
// onpointerover, ...) it doesn't know about.
const BLOCKED_ATTRS = ["onclick", "onerror", "onload", "onmouseover"];
function filterAttrs(input: string): string {
  let out = input;
  for (const attr of BLOCKED_ATTRS) {
    out = out.replace(new RegExp(attr + "\\s*=", "gi"), "");
  }
  return out;
}

function render(status: string) {
  return `
    <h3 style="margin-top:0;font-size:16px;">Profile Status</h3>
    <p style="font-size:12px;color:#8a8f98;">This field blocks onclick, onerror, onload, and onmouseover.</p>
    <div style="margin-top:10px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">
      ${status || "<em style=\"color:#8a8f98;\">No status set.</em>"}
    </div>
    <form method="POST" style="margin-top:16px;">
      <input type="text" name="status" placeholder="What's on your mind?" />
      <button type="submit">Save</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const status = getSingleStoredValue(sessionId, "F3", "status") ?? "";
  await logVulnRequest(req, "F3", "Rendered filtered status");
  return htmlResponse(vulnPage({ title: "Profile Status", bodyHtml: render(status) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const raw = form.get("status") ?? "";
  const filtered = filterAttrs(raw);
  setSingleStoredValue(sessionId, "F3", "status", filtered);
  await logVulnRequest(req, "F3", `Filtered "${raw}" -> "${filtered}"`, raw);
  return NextResponse.redirect(new URL("/vuln/f3", req.url), 303);
}
