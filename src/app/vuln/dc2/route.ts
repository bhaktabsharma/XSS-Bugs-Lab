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
    <h3 style="margin-top:0;font-size:16px;">App Comments</h3>
    <p style="font-size:12px;color:#8a8f98;">Comments allow "safe" HTML — scripts, iframes, and event-handler attributes are all stripped. This app deliberately avoids bare window globals for its config lookup.</p>
    <div id="comment-list">${list}</div>
    <form method="POST" style="margin-top:16px;">
      <textarea name="comment" rows="3" placeholder="Add a comment..."></textarea>
      <button type="submit">Post comment</button>
    </form>
    <script>
      // VULNERABLE: an explicit getElementById lookup feels safer than a
      // bare global, but it's just as clobberable when the id can be
      // supplied by untrusted HTML with no type-check on the result.
      var el = document.getElementById('appConfig');
      var url = el && el.dataset && el.dataset.scriptUrl;
      if (url) {
        var s = document.createElement('script');
        s.src = url;
        document.body.appendChild(s);
      }
    </script>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const comments = getStoredItems(sessionId, "DC2", "comments");
  await logVulnRequest(req, "DC2", `Rendered ${comments.length} comment(s), checking getElementById('appConfig')`);
  return htmlResponse(vulnPage({ title: "App Comments", bodyHtml: render(comments) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const comment = form.get("comment") ?? "";
  if (comment.trim()) addStoredItem(sessionId, "DC2", "comments", comment);
  await logVulnRequest(req, "DC2", "Stored new comment (safe-HTML filtered at render time)", comment);
  return NextResponse.redirect(new URL("/vuln/dc2", req.url), 303);
}
