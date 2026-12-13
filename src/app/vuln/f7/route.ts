import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// A genuine allowlist-based sanitizer: strips any tag not on the allowlist,
// and strips on* event-handler attributes from allowed tags — EXCEPT it was
// configured to let <svg> through untouched, attributes and all, so writers
// could embed simple inline icons.
const ALLOWED_TAGS = ["p", "b", "i", "em", "strong", "a", "br", "svg", "path", "circle"];

function sanitize(input: string): string {
  return input.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (match, tagNameRaw, attrs) => {
    const tag = String(tagNameRaw).toLowerCase();
    if (!ALLOWED_TAGS.includes(tag)) return ""; // disallowed tag: strip entirely

    // VULNERABLE: svg is allowed through with its attributes untouched.
    if (tag === "svg") return match;

    const isClosing = String(match).startsWith("</");
    if (isClosing) return `</${tag}>`;
    const cleanedAttrs = String(attrs).replace(
      /\s+on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi,
      ""
    );
    return `<${tag}${cleanedAttrs}>`;
  });
}

function render(posts: { value: string; created_at: string }[]) {
  const list = posts.length
    ? posts
        .map(
          (p) =>
            `<div style="border-top:1px solid #eee;padding:12px 0;font-size:14px;">${p.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No posts yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Blog Editor</h3>
    <p style="font-size:12px;color:#8a8f98;">Allowed tags: p, b, i, em, strong, a, br, svg, path, circle (svg is permitted for embedding simple icons).</p>
    ${list}
    <form method="POST" style="margin-top:16px;">
      <textarea name="post" rows="3" placeholder="Write a post..."></textarea>
      <button type="submit">Publish</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const posts = getStoredItems(sessionId, "F7", "posts");
  await logVulnRequest(req, "F7", `Rendered ${posts.length} sanitized post(s)`);
  return htmlResponse(vulnPage({ title: "Blog Editor", bodyHtml: render(posts) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const raw = form.get("post") ?? "";
  const clean = sanitize(raw);
  if (clean.trim()) addStoredItem(sessionId, "F7", "posts", clean);
  await logVulnRequest(req, "F7", `Sanitized "${raw}" -> "${clean}"`, raw);
  return NextResponse.redirect(new URL("/vuln/f7", req.url), 303);
}
