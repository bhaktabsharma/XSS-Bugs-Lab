import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(replies: { value: string; created_at: string }[]) {
  const list = replies.length
    ? replies
        .map(
          (r) =>
            `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;"><strong style="font-size:12px;color:#8a8f98;">reply &middot; </strong>${r.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No replies yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Best laptop for a CS degree?</h3>
    <p style="font-size:13px;color:#8a8f98;">Started by student_22</p>
    <p style="font-size:14px;color:#333;border-bottom:1px solid #eee;padding-bottom:12px;">Looking for recommendations under $1000, mainly for coursework and some light gaming.</p>
    ${list}
    <form method="POST" style="margin-top:16px;">
      <textarea name="reply" rows="3" placeholder="Write a reply..."></textarea>
      <button type="submit">Post reply</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const replies = getStoredItems(sessionId, "S4", "replies");
  await logVulnRequest(req, "S4", `Rendered ${replies.length} stored repl(y/ies) unescaped`);
  return htmlResponse(vulnPage({ title: "DevForum — Thread", bodyHtml: render(replies) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const reply = form.get("reply") ?? "";
  if (reply.trim()) addStoredItem(sessionId, "S4", "replies", reply);
  await logVulnRequest(req, "S4", "Stored new reply unescaped", reply);
  return NextResponse.redirect(new URL("/vuln/s4", req.url), 303);
}
