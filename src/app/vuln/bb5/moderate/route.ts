import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(reports: { value: string; created_at: string }[]) {
  const list = reports.length
    ? reports
        .map(
          (r, i) =>
            `<div style="border-top:1px solid #333;padding:10px 0;font-size:14px;"><strong style="font-size:12px;color:#9ca3af;">Report #${i + 1} on post by alex_dev &middot; reason: </strong>${r.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#9ca3af;">No pending reports.</p>`;

  return `
    <div style="background:#111827;color:#e5e7eb;margin:-20px -20px 16px -20px;padding:14px 20px;font-size:12px;letter-spacing:0.05em;text-transform:uppercase;">
      Moderator Queue &middot; Community Platform
    </div>
    <h3 style="margin-top:0;font-size:16px;">Pending Reports</h3>
    ${list}
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const reports = getStoredItems(sessionId, "BB5", "reports");
  await logVulnRequest(req, "BB5", `Moderator view rendered ${reports.length} report(s)`);
  return htmlResponse(vulnPage({ title: "Moderator Queue", bodyHtml: render(reports) }));
}
