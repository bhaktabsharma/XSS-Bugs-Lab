import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// VULNERABLE FILTER: removes the literal substrings "<script>" and
// "</script>" — but only ONE PASS over the input, not repeatedly until no
// more matches remain. Nesting one inside another lets the leftover
// fragments recombine into exactly the tag being blocked.
function stripScriptTagsOnePass(input: string): string {
  return input.split("<script>").join("").split("</script>").join("");
}

function render(messages: { value: string; created_at: string }[]) {
  const list = messages.length
    ? messages
        .map(
          (m) =>
            `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;">${m.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No messages yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Message Board</h3>
    <p style="font-size:12px;color:#8a8f98;">This board strips &lt;script&gt; and &lt;/script&gt; from posts.</p>
    ${list}
    <form method="POST" style="margin-top:16px;">
      <textarea name="message" rows="3" placeholder="Post a message..."></textarea>
      <button type="submit">Post</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const messages = getStoredItems(sessionId, "F9", "messages");
  await logVulnRequest(req, "F9", `Rendered ${messages.length} filtered message(s)`);
  return htmlResponse(vulnPage({ title: "Message Board", bodyHtml: render(messages) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const raw = form.get("message") ?? "";
  const filtered = stripScriptTagsOnePass(raw);
  if (filtered.trim()) addStoredItem(sessionId, "F9", "messages", filtered);
  await logVulnRequest(req, "F9", `Filtered "${raw}" -> "${filtered}"`, raw);
  return NextResponse.redirect(new URL("/vuln/f9", req.url), 303);
}
