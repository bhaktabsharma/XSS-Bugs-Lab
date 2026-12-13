import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { getSingleStoredValue, setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// A genuinely correct HTML sanitizer for HTML-body/attribute context: it
// HTML-encodes angle brackets. The bug isn't in this function — it's in
// USING it for a context it wasn't designed for.
function sanitizeForHtml(input: string): string {
  return input.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function render(nickname: string) {
  const safeForHtml = sanitizeForHtml(nickname);
  return `
    <h3 style="margin-top:0;font-size:16px;">Chat Nickname</h3>
    <p style="font-size:12px;color:#8a8f98;">Your nickname is HTML-sanitized before being embedded for the chat widget's script to use.</p>
    <div id="chat-widget" style="margin-top:10px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;"></div>
    <form method="POST" style="margin-top:16px;">
      <input type="text" name="nickname" placeholder="Set your nickname" />
      <button type="submit">Save</button>
    </form>
    <script>
      // The value below genuinely went through HTML sanitization first.
      var nickname = "${safeForHtml}";
      document.getElementById('chat-widget').textContent = nickname
        ? 'Chatting as: ' + nickname
        : 'No nickname set.';
    </script>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const nickname = getSingleStoredValue(sessionId, "F10", "nickname") ?? "";
  await logVulnRequest(req, "F10", "Rendered nickname (HTML-sanitized, embedded in JS string context)");
  return htmlResponse(vulnPage({ title: "Chat Nickname", bodyHtml: render(nickname) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const nickname = form.get("nickname") ?? "";
  setSingleStoredValue(sessionId, "F10", "nickname", nickname);
  await logVulnRequest(req, "F10", "Stored raw nickname (sanitized only at render time, for HTML context)", nickname);
  return NextResponse.redirect(new URL("/vuln/f10", req.url), 303);
}
