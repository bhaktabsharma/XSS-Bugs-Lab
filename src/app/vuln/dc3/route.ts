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
    <h3 style="margin-top:0;font-size:16px;">Team Wiki</h3>
    <p style="font-size:12px;color:#8a8f98;">Comments allow "safe" HTML — scripts, iframes, and event-handler attributes are all stripped. This page never parses its own URL's query string.</p>
    <div id="comment-list">${list}</div>
    <form method="POST" style="margin-top:16px;">
      <textarea name="comment" rows="3" placeholder="Add a comment..."></textarea>
      <button type="submit">Post comment</button>
    </form>
    <div id="debug-area"></div>
    <script>
      // Same vulnerable path-setter as the PP labs — no guard for special
      // property names.
      function setNestedProperty(obj, pathParts, value) {
        var current = obj;
        for (var i = 0; i < pathParts.length - 1; i++) {
          var key = pathParts[i];
          if (typeof current[key] !== 'object' || current[key] === null) current[key] = {};
          current = current[key];
        }
        current[pathParts[pathParts.length - 1]] = value;
      }
      function parseBracketParam(key) {
        return key.split('[').map(function (p) { return p.replace(']', ''); });
      }

      // VULNERABLE: reads an implicit global (clobberable) rather than this
      // page's own URL, and — if present — parses ITS query string with the
      // same unguarded setter above.
      var link = window.configLink;
      if (link && link.href) {
        var qs = link.href.split('?')[1] || '';
        var appSettings = {};
        new URLSearchParams(qs).forEach(function (value, key) {
          setNestedProperty(appSettings, parseBracketParam(key), value);
        });

        var pageState = {};
        if (pageState.debugHtml) {
          document.getElementById('debug-area').innerHTML = pageState.debugHtml;
        }
      }
    </script>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const comments = getStoredItems(sessionId, "DC3", "comments");
  await logVulnRequest(req, "DC3", `Rendered ${comments.length} comment(s), checking window.configLink`);
  return htmlResponse(vulnPage({ title: "Team Wiki", bodyHtml: render(comments) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const comment = form.get("comment") ?? "";
  if (comment.trim()) addStoredItem(sessionId, "DC3", "comments", comment);
  await logVulnRequest(req, "DC3", "Stored new comment (safe-HTML filtered at render time)", comment);
  return NextResponse.redirect(new URL("/vuln/dc3", req.url), 303);
}
