import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(ticketCount: number, justSubmitted: boolean) {
  return `
    ${
      justSubmitted
        ? `<p style="font-size:14px;color:#14532d;background:#ecfdf3;padding:10px;border-radius:6px;">Thanks — your ticket has been submitted to our support team.</p>`
        : ""
    }
    <h3 style="margin-top:0;font-size:16px;">Contact support</h3>
    <p style="font-size:13px;color:#555;">Describe your issue and a team member will follow up. You will not see your ticket rendered again on this page — support tickets are only reviewed internally.</p>
    <form method="POST" style="margin-top:10px;">
      <textarea name="message" rows="4" placeholder="Describe your issue..."></textarea>
      <button type="submit">Submit ticket</button>
    </form>
    <p style="font-size:12px;color:#8a8f98;margin-top:14px;">${safeEncode(String(ticketCount))} ticket(s) submitted so far in this session.</p>
    <p style="font-size:12px;margin-top:20px;border-top:1px dashed #d6d9de;padding-top:10px;">
      <a href="/vuln/s5/admin">Internal: Support Admin Dashboard</a>
      <span style="color:#8a8f98;"> (simulated privileged view, for lab purposes)</span>
    </p>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const tickets = getStoredItems(sessionId, "S5", "tickets");
  await logVulnRequest(req, "S5", "Rendered ticket submission form (no ticket content shown here)");
  return htmlResponse(
    vulnPage({ title: "Support — Acme Cloud", bodyHtml: render(tickets.length, false) })
  );
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const message = form.get("message") ?? "";
  if (message.trim()) addStoredItem(sessionId, "S5", "tickets", message);
  await logVulnRequest(req, "S5", "Stored new ticket (unescaped, rendered only on admin view)", message);
  return NextResponse.redirect(new URL("/vuln/s5", req.url), 303);
}
