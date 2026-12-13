import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(comments: { value: string; created_at: string }[]) {
  const listJson = JSON.stringify(comments.map((c) => c.value));
  return `
    <h3 style="margin-top:0;font-size:16px;">Comments (real DOM sanitizer)</h3>
    <p style="font-size:12px;color:#8a8f98;">Comments are parsed into a real DOM tree, cleaned against an allowlist (p, b, i, em, strong, br, span, a, noscript), and serialized back to a string before being inserted into the page. Tested in Chromium-based browsers.</p>
    <div id="comments" data-comments="${listJson.replace(/"/g, "&quot;")}"></div>
    <form method="POST" style="margin-top:16px;">
      <textarea name="comment" rows="3" placeholder="Add a comment..."></textarea>
      <button type="submit">Post comment</button>
    </form>
    <script>
      // A genuine DOM-based sanitizer: parses input in an INERT document
      // (created via document.implementation.createHTMLDocument, which has
      // no browsing context and therefore scripting DISABLED), strips
      // anything not on the allowlist, then serializes the cleaned tree
      // back to a string.
      var ALLOWED = ['P','B','I','EM','STRONG','BR','SPAN','A','NOSCRIPT'];
      var ALLOWED_ATTRS = ['title','class','href'];

      function sanitize(input) {
        var inertDoc = document.implementation.createHTMLDocument('');
        inertDoc.body.innerHTML = input;
        (function clean(node) {
          Array.prototype.slice.call(node.children).forEach(function (el) {
            if (ALLOWED.indexOf(el.tagName) === -1) {
              el.remove();
              return;
            }
            Array.prototype.slice.call(el.attributes).forEach(function (attr) {
              if (ALLOWED_ATTRS.indexOf(attr.name) === -1) el.removeAttribute(attr.name);
            });
            clean(el);
          });
        })(inertDoc.body);
        return inertDoc.body.innerHTML;
      }

      var container = document.getElementById('comments');
      var comments = JSON.parse(container.getAttribute('data-comments') || '[]');
      if (comments.length === 0) {
        container.textContent = 'No comments yet.';
      } else {
        comments.forEach(function (c) {
          var div = document.createElement('div');
          div.style.cssText = 'border-top:1px solid #eee;padding:10px 0;font-size:14px;';
          // This assignment happens in the REAL page, where scripting is
          // enabled — a different parsing context than the one sanitize()
          // used internally. That mismatch is the entire bug.
          div.innerHTML = sanitize(c);
          container.appendChild(div);
        });
      }
    </script>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const comments = getStoredItems(sessionId, "MX1", "comments");
  await logVulnRequest(req, "MX1", `Rendered ${comments.length} comment(s) through the real DOM sanitizer`);
  return htmlResponse(vulnPage({ title: "Comments (real DOM sanitizer)", bodyHtml: render(comments) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const comment = form.get("comment") ?? "";
  if (comment.trim()) addStoredItem(sessionId, "MX1", "comments", comment);
  await logVulnRequest(req, "MX1", "Stored new comment (unfiltered at storage time)", comment);
  return NextResponse.redirect(new URL("/vuln/mx1", req.url), 303);
}
