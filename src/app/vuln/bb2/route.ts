import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(ticketCount: number, justSubmitted: boolean) {
  return `
    ${justSubmitted ? `<p style="font-size:14px;color:#14532d;background:#ecfdf3;padding:10px;border-radius:6px;">Thanks — your ticket has been submitted.</p>` : ""}
    <h3 style="margin-top:0;font-size:16px;">Contact Support</h3>
    <p style="font-size:13px;color:#555;">Browse our <a href="#">FAQ</a> or submit a ticket below.</p>
    <form method="POST" style="margin-top:10px;">
      <textarea name="message" rows="4" placeholder="Describe your issue..."></textarea>
      <button type="submit">Submit ticket</button>
    </form>
    <p style="font-size:12px;color:#8a8f98;margin-top:14px;">${ticketCount} ticket(s) submitted so far.</p>
    <p style="font-size:12px;margin-top:20px;border-top:1px dashed #d6d9de;padding-top:10px;">
      <a href="/vuln/bb2/staff">Staff login</a>
    </p>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const tickets = getStoredItems(sessionId, "BB2", "tickets");
  await logVulnRequest(req, "BB2", "Rendered ticket submission form");
  return htmlResponse(vulnPage({ title: "Support — Acme Helpdesk", bodyHtml: render(tickets.length, false) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const message = form.get("message") ?? "";
  if (message.trim()) addStoredItem(sessionId, "BB2", "tickets", message);
  await logVulnRequest(req, "BB2", "Stored new ticket", message);
  return NextResponse.redirect(new URL("/vuln/bb2", req.url), 303);
}
