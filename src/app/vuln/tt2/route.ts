import { NextRequest, NextResponse } from "next/server";
import { cspVulnPage, htmlResponseWithCsp } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

const CSP =
  "default-src 'self'; script-src 'self'; object-src 'none'; require-trusted-types-for 'script'; trusted-types default";

function render(comments: { value: string; created_at: string }[]) {
  const listJson = JSON.stringify(comments.map((c) => c.value));
  return `
    <h3 style="margin-top:0;font-size:16px;">Comments (Trusted Types enforced)</h3>
    <p style="font-size:12px;color:#8a8f98;">require-trusted-types-for 'script' is active here too — but this page never throws a Trusted Types console error, even for a raw injection. Worth asking why.</p>
    <div id="comments" data-comments="${listJson.replace(/"/g, "&quot;")}"></div>
    <form method="POST" style="margin-top:16px;">
      <textarea name="comment" rows="3" placeholder="Add a comment..."></textarea>
      <button type="submit">Post comment</button>
    </form>
    <pre style="margin-top:20px;font-size:11px;background:#1a1d23;color:#d4f7dc;padding:10px;border-radius:6px;">Content-Security-Policy: ${CSP}</pre>
    <script src="/tt2-app.js"></script>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const comments = getStoredItems(sessionId, "TT2", "comments");
  await logVulnRequest(req, "TT2", `Rendered ${comments.length} comment(s) through the auto-invoked 'default' policy`);
  return htmlResponseWithCsp(
    cspVulnPage({ title: "Comments (Trusted Types enforced)", bodyHtml: render(comments) }),
    CSP
  );
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const comment = form.get("comment") ?? "";
  if (comment.trim()) addStoredItem(sessionId, "TT2", "comments", comment);
  await logVulnRequest(req, "TT2", "Stored new comment (unfiltered at storage time)", comment);
  return NextResponse.redirect(new URL("/vuln/tt2", req.url), 303);
}
