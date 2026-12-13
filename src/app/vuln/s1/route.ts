import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(comments: { value: string; created_at: string }[]) {
  const list = comments.length
    ? comments
        .map(
          (c) =>
            `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;">${c.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No comments yet — be the first.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Why output encoding matters</h3>
    <p style="font-size:13px;color:#555;">Posted by admin &middot; Security Blog</p>
    <p style="font-size:14px;color:#333;">A short post about why every rendered value needs its own encoding step, regardless of where it came from.</p>
    <h4 style="font-size:14px;margin-bottom:6px;">Comments</h4>
    ${list}
    <form method="POST" style="margin-top:16px;">
      <textarea name="comment" rows="3" placeholder="Add a comment..."></textarea>
      <button type="submit">Post comment</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const comments = getStoredItems(sessionId, "S1", "comments");
  await logVulnRequest(req, "S1", `Rendered ${comments.length} stored comment(s) unescaped`);
  return htmlResponse(vulnPage({ title: "Security Blog", bodyHtml: render(comments) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const comment = form.get("comment") ?? "";
  if (comment.trim()) addStoredItem(sessionId, "S1", "comments", comment);
  await logVulnRequest(req, "S1", `Stored new comment unescaped`, comment);
  return NextResponse.redirect(new URL("/vuln/s1", req.url), 303);
}
