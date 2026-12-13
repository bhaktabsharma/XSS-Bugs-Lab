import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(reportCount: number) {
  return `
    <h3 style="margin-top:0;font-size:16px;">Community Feed</h3>
    <div style="border:1px solid #eee;border-radius:6px;padding:12px;font-size:14px;margin-bottom:12px;">
      <strong>alex_dev</strong> posted: "Just shipped a new feature, excited to see how it performs!"
      <div style="margin-top:8px;"><a href="#report-form" style="font-size:12px;">Report this post</a></div>
    </div>
    <form id="report-form" method="POST" style="margin-top:16px;">
      <label style="font-size:13px;color:#555;">Report this post (reason optional)</label>
      <textarea name="reason" rows="2" placeholder="Why are you reporting this?"></textarea>
      <button type="submit">Submit report</button>
    </form>
    <p style="font-size:12px;color:#8a8f98;margin-top:14px;">${reportCount} report(s) submitted so far.</p>
    <p style="font-size:12px;margin-top:20px;border-top:1px dashed #d6d9de;padding-top:10px;">
      <a href="/vuln/bb5/moderate">Moderator login</a>
    </p>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const reports = getStoredItems(sessionId, "BB5", "reports");
  await logVulnRequest(req, "BB5", "Rendered community feed with report form");
  return htmlResponse(vulnPage({ title: "Community Feed", bodyHtml: render(reports.length) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const reason = form.get("reason") ?? "";
  addStoredItem(sessionId, "BB5", "reports", reason || "(no reason given)");
  await logVulnRequest(req, "BB5", "Stored new report reason", reason);
  return NextResponse.redirect(new URL("/vuln/bb5", req.url), 303);
}
