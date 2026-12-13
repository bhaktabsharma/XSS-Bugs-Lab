import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(tickets: { value: string; created_at: string }[]) {
  const list = tickets.length
    ? tickets
        .map(
          (t, i) =>
            `<div style="border-top:1px solid #333;padding:10px 0;font-size:14px;"><strong style="font-size:12px;color:#9ca3af;">Ticket #${i + 1} &middot; </strong>${t.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#9ca3af;">No open tickets.</p>`;

  return `
    <div style="background:#111827;color:#e5e7eb;margin:-20px -20px 16px -20px;padding:14px 20px;font-size:12px;letter-spacing:0.05em;text-transform:uppercase;">
      Internal &middot; Support Admin Dashboard &middot; Simulated privileged view
    </div>
    <h3 style="margin-top:0;font-size:16px;">Open tickets</h3>
    ${list}
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const tickets = getStoredItems(sessionId, "S5", "tickets");
  await logVulnRequest(
    req,
    "S5",
    `Admin view rendered ${tickets.length} stored ticket(s) unescaped`
  );
  return htmlResponse(
    vulnPage({ title: "Admin Dashboard — Acme Cloud", bodyHtml: render(tickets) })
  );
}
