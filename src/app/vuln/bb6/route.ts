import { NextRequest, NextResponse } from "next/server";
import { safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// Deliberately does NOT include the usual impact-helper script. If it did,
// the low-value reflected bug on this page could trivially call
// window.__labImpact('BB6') itself, which would silently defeat the whole
// "you must reach the higher-impact path" premise of this lab — since that
// helper function is otherwise identical on every /vuln/* page regardless
// of which underlying bug triggered it. Only the staff dashboard exposes it.
function page(theme: string, ticketCount: number): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Acme Helpdesk</title>
<style>
  body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; background:#f6f7f9; color:#1a1d23; margin:0; padding:32px 20px; }
  .app-shell { max-width: 640px; margin: 0 auto; }
  .app-header { font-size: 13px; color: #8a8f98; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid #e3e5e9; }
  .app-card { background: #fff; border: 1px solid #e3e5e9; border-radius: 8px; padding: 20px; }
  input, textarea, button { font-family: inherit; font-size: 14px; }
  textarea { width: 100%; padding: 8px 10px; border: 1px solid #d6d9de; border-radius: 6px; margin-bottom: 10px; }
  button { padding: 8px 16px; border-radius: 6px; border: none; background: #1a1d23; color: #fff; cursor: pointer; }
  a { color: #2563eb; }
</style>
</head>
<body>
<div class="app-shell">
  <div class="app-header">Acme Helpdesk</div>
  <div class="app-card">
    <h3 style="margin-top:0;font-size:16px;">Acme Helpdesk</h3>
    <section style="border:1px solid #e3e5e9;border-radius:6px;padding:12px;margin-bottom:16px;">
      <h4 style="font-size:13px;margin:0 0 8px 0;color:#555;">Live Chat Widget Preview</h4>
      <p style="font-size:12px;color:#8a8f98;">Customize the preview: /vuln/bb6?theme=dark</p>
      <div style="margin-top:8px;font-size:13px;">Current theme: ${theme}</div>
    </section>
    <section>
      <h4 style="font-size:13px;margin:0 0 8px 0;color:#555;">Submit a Ticket</h4>
      <form method="POST">
        <textarea name="message" rows="3" placeholder="Describe your issue..."></textarea>
        <button type="submit">Submit ticket</button>
      </form>
      <p style="font-size:12px;color:#8a8f98;margin-top:10px;">${safeEncode(String(ticketCount))} ticket(s) submitted so far.</p>
    </section>
    <p style="font-size:12px;margin-top:20px;border-top:1px dashed #d6d9de;padding-top:10px;">
      <a href="/vuln/bb6/staff">Staff login</a>
    </p>
  </div>
</div>
</body>
</html>`;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const theme = req.nextUrl.searchParams.get("theme") ?? "light";
  const tickets = getStoredItems(sessionId, "BB6", "tickets");
  await logVulnRequest(req, "BB6", `Reflected theme="${theme}" unescaped (no impact helper on this page); rendered ${tickets.length} ticket count`);
  return new Response(page(theme, tickets.length), {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const message = form.get("message") ?? "";
  if (message.trim()) addStoredItem(sessionId, "BB6", "tickets", message);
  await logVulnRequest(req, "BB6", "Stored new ticket (renders only on staff view)", message);
  return NextResponse.redirect(new URL("/vuln/bb6", req.url), 303);
}
