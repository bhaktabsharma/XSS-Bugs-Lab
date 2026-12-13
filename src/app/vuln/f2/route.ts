import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { getSingleStoredValue, setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// VULNERABLE FILTER: strips a specific list of "dangerous" tag names, but
// says nothing about attributes — so any other tag with an event handler
// sails through untouched.
const BLOCKED_TAGS = ["script", "iframe", "object", "embed"];
function filterTags(input: string): string {
  let out = input;
  for (const tag of BLOCKED_TAGS) {
    out = out.replace(new RegExp(`</?${tag}[^>]*>`, "gi"), "");
  }
  return out;
}

function render(bio: string) {
  return `
    <h3 style="margin-top:0;font-size:16px;">Your Bio</h3>
    <p style="font-size:12px;color:#8a8f98;">This field blocks &lt;script&gt;, &lt;iframe&gt;, &lt;object&gt;, and &lt;embed&gt; tags.</p>
    <div style="margin-top:10px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">
      ${bio || "<em style=\"color:#8a8f98;\">No bio set.</em>"}
    </div>
    <form method="POST" style="margin-top:16px;">
      <textarea name="bio" rows="2" placeholder="Tell us about yourself..."></textarea>
      <button type="submit">Save bio</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const bio = getSingleStoredValue(sessionId, "F2", "bio") ?? "";
  await logVulnRequest(req, "F2", "Rendered filtered bio");
  return htmlResponse(vulnPage({ title: "Your Bio", bodyHtml: render(bio) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const raw = form.get("bio") ?? "";
  const filtered = filterTags(raw);
  setSingleStoredValue(sessionId, "F2", "bio", filtered);
  await logVulnRequest(req, "F2", `Filtered "${raw}" -> "${filtered}"`, raw);
  return NextResponse.redirect(new URL("/vuln/f2", req.url), 303);
}
