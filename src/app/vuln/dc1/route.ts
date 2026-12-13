import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";
import { clobberSafeSanitize } from "@/lib/clobber-sanitize";

function render(comments: { value: string; created_at: string }[]) {
  const list = comments.length
    ? comments
        .map(
          (c) =>
            `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;">${clobberSafeSanitize(c.value)}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No comments yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Blog Comments</h3>
    <p style="font-size:12px;color:#8a8f98;">Comments allow "safe" HTML — scripts, iframes, and event-handler attributes are all stripped.</p>
    <div id="comment-list">${list}</div>
    <form method="POST" style="margin-top:16px;">
      <textarea name="comment" rows="3" placeholder="Add a comment..."></textarea>
      <button type="submit">Post comment</button>
    </form>
    <script>
      // VULNERABLE: falls back to an implicit global with no check that
      // it's actually a plain object rather than a clobbered DOM
      // element/collection.
      var config = window.pluginConfig || {};
      if (config.scriptUrl) {
        var s = document.createElement('script');
        s.src = config.scriptUrl;
        document.body.appendChild(s);
      }
    </script>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const comments = getStoredItems(sessionId, "DC1", "comments");
  await logVulnRequest(req, "DC1", `Rendered ${comments.length} comment(s), checking window.pluginConfig`);
  return htmlResponse(vulnPage({ title: "Blog Comments", bodyHtml: render(comments) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const comment = form.get("comment") ?? "";
  if (comment.trim()) addStoredItem(sessionId, "DC1", "comments", comment);
  await logVulnRequest(req, "DC1", "Stored new comment (safe-HTML filtered at render time)", comment);
  return NextResponse.redirect(new URL("/vuln/dc1", req.url), 303);
}
