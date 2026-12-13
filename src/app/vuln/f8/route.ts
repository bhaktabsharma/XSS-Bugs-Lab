import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { getSingleStoredValue, setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// VULNERABLE FILTER: this regex requires actual whitespace between the tag
// name and its attributes to consider it a match. Browsers, however, treat
// a stray "/" right after a tag name the same as whitespace when it's not
// immediately followed by ">" — a well-known HTML parsing quirk this regex
// doesn't account for.
function looksLikeDangerousImg(input: string): boolean {
  return /<img\s+[^>]*on\w+\s*=/i.test(input);
}

function render(username: string) {
  return `
    <h3 style="margin-top:0;font-size:16px;">Set Your Username</h3>
    <p style="font-size:12px;color:#8a8f98;">We block &lt;img&gt; tags with event handlers.</p>
    <div style="margin-top:10px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">
      Current username: ${username || "<em style=\"color:#8a8f98;\">none</em>"}
    </div>
    <form method="POST" style="margin-top:16px;">
      <input type="text" name="username" placeholder="New username" />
      <button type="submit">Save</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const username = getSingleStoredValue(sessionId, "F8", "username") ?? "";
  await logVulnRequest(req, "F8", "Rendered filtered username");
  return htmlResponse(vulnPage({ title: "Set Your Username", bodyHtml: render(username) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const raw = form.get("username") ?? "";
  const blocked = looksLikeDangerousImg(raw);
  const finalValue = blocked ? "[blocked - dangerous img detected]" : raw;
  setSingleStoredValue(sessionId, "F8", "username", finalValue);
  await logVulnRequest(req, "F8", `blocked=${blocked}, stored="${finalValue}"`, raw);
  return NextResponse.redirect(new URL("/vuln/f8", req.url), 303);
}
