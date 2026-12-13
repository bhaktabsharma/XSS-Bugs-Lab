import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(items: { value: string; created_at: string }[]) {
  const list = items.length
    ? items
        .map(
          (c) =>
            `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;">${c.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No feedback yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Feedback</h3>
    <p style="font-size:12px;color:#8a8f98;">The live preview below strips anything tag-like as you type — that really works. It's just the only place it happens.</p>
    ${list}
    <form id="fbform" style="margin-top:16px;">
      <textarea id="msg" rows="3" placeholder="Your feedback..."></textarea>
      <div id="preview" style="margin-top:8px;font-size:12px;color:#8a8f98;"></div>
      <button type="submit">Submit</button>
    </form>
    <script>
      var msgField = document.getElementById('msg');
      var preview = document.getElementById('preview');
      function clientSanitize(s) { return s.replace(/<[^>]*>/g, ''); }
      msgField.addEventListener('input', function () {
        preview.textContent = 'Preview: ' + clientSanitize(msgField.value);
      });
      document.getElementById('fbform').addEventListener('submit', function (e) {
        e.preventDefault();
        // The request sent to the server carries the CLIENT-SANITIZED value
        // in this normal flow — the bug is that the server trusts it blindly
        // and never checks it again itself.
        var body = new URLSearchParams();
        body.set('message', clientSanitize(msgField.value));
        fetch('/vuln/f5', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
          .then(function () { location.reload(); });
      });
    </script>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const items = getStoredItems(sessionId, "F5", "feedback");
  await logVulnRequest(req, "F5", `Rendered ${items.length} feedback item(s)`);
  return htmlResponse(vulnPage({ title: "Feedback", bodyHtml: render(items) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const message = form.get("message") ?? "";
  // VULNERABLE: no server-side sanitization or encoding at all — the server
  // fully trusts that the client already handled it.
  if (message.trim()) addStoredItem(sessionId, "F5", "feedback", message);
  await logVulnRequest(req, "F5", "Stored feedback with NO server-side filtering", message);
  return NextResponse.json({ ok: true });
}
