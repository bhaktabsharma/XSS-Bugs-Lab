import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { getSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(message: string | undefined) {
  return `
    <div style="background:#111827;color:#e5e7eb;margin:-20px -20px 16px -20px;padding:14px 20px;font-size:12px;letter-spacing:0.05em;text-transform:uppercase;">
      alex's inbox &middot; Simulated recipient view
    </div>
    <h3 style="margin-top:0;font-size:16px;">Inbox</h3>
    ${
      message
        ? `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;">${message}</div>`
        : `<p style="font-size:13px;color:#8a8f98;">No messages yet.</p>`
    }
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const message = getSingleStoredValue(sessionId, "S8", "inbox_message");
  await logVulnRequest(req, "S8", "Inbox rendered stored message unescaped");
  return htmlResponse(vulnPage({ title: "Inbox — ChatWave", bodyHtml: render(message) }));
}
