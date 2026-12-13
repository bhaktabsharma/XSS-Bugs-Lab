import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// VULNERABLE FILTER: removes the literal lowercase substring "script" only.
// Any other capitalization (ScRiPt, SCRIPT, ...) passes straight through —
// and the browser doesn't care about tag-name casing at all.
function filterKeyword(input: string): string {
  return input.split("script").join("");
}

function render(comments: { value: string; created_at: string }[]) {
  const list = comments.length
    ? comments
        .map(
          (c) =>
            `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;">${c.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No comments yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Filtered Comments</h3>
    <p style="font-size:12px;color:#8a8f98;">This form strips the word "script" from anything you post.</p>
    ${list}
    <form method="POST" style="margin-top:16px;">
      <textarea name="comment" rows="3" placeholder="Add a comment..."></textarea>
      <button type="submit">Post comment</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const comments = getStoredItems(sessionId, "F1", "comments");
  await logVulnRequest(req, "F1", `Rendered ${comments.length} filtered comment(s)`);
  return htmlResponse(vulnPage({ title: "Filtered Comments", bodyHtml: render(comments) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const raw = form.get("comment") ?? "";
  const filtered = filterKeyword(raw);
  if (filtered.trim()) addStoredItem(sessionId, "F1", "comments", filtered);
  await logVulnRequest(req, "F1", `Filtered "${raw}" -> "${filtered}"`, raw);
  return NextResponse.redirect(new URL("/vuln/f1", req.url), 303);
}
