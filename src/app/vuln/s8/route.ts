import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(justSent: boolean) {
  return `
    ${
      justSent
        ? `<p style="font-size:14px;color:#14532d;background:#ecfdf3;padding:10px;border-radius:6px;">Message sent to alex.</p>`
        : ""
    }
    <h3 style="margin-top:0;font-size:16px;">New message</h3>
    <p style="font-size:13px;color:#555;">To: <strong>alex</strong></p>
    <form method="POST">
      <textarea name="message" rows="4" placeholder="Write your message..."></textarea>
      <button type="submit">Send</button>
    </form>
    <p style="font-size:12px;margin-top:20px;border-top:1px dashed #d6d9de;padding-top:10px;">
      <a href="/vuln/s8/inbox">Open alex's inbox</a>
      <span style="color:#8a8f98;"> (simulated recipient view, for lab purposes)</span>
    </p>
  `;
}

export async function GET(req: NextRequest) {
  await logVulnRequest(req, "S8", "Rendered compose view");
  return htmlResponse(vulnPage({ title: "Messages — ChatWave", bodyHtml: render(false) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const message = form.get("message") ?? "";
  setSingleStoredValue(sessionId, "S8", "inbox_message", message);
  await logVulnRequest(req, "S8", "Stored message unescaped (rendered only in recipient inbox)", message);
  return NextResponse.redirect(new URL("/vuln/s8", req.url), 303);
}
