import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { getSingleStoredValue, setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(username: string) {
  const name = username || "Guest";
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eee;padding-bottom:10px;margin-bottom:14px;">
      <strong style="font-size:14px;">CommunityForum</strong>
      <span style="font-size:13px;color:#555;">Logged in as: ${name}</span>
    </div>
    <h4 style="font-size:14px;margin-bottom:6px;">Recent activity</h4>
    <p style="font-size:13px;color:#555;">${name} viewed the "Getting Started" thread.</p>
    <p style="font-size:13px;color:#555;">${name} joined 3 groups.</p>
    <form method="POST" style="margin-top:18px;">
      <label style="font-size:13px;color:#555;">Change your display name</label>
      <input type="text" name="username" placeholder="Display name" />
      <button type="submit">Save</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const username = getSingleStoredValue(sessionId, "S3", "username") ?? "";
  await logVulnRequest(req, "S3", "Rendered stored username unescaped (2 locations)");
  return htmlResponse(vulnPage({ title: "CommunityForum", bodyHtml: render(username) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const username = form.get("username") ?? "";
  setSingleStoredValue(sessionId, "S3", "username", username);
  await logVulnRequest(req, "S3", "Stored new username unescaped", username);
  return NextResponse.redirect(new URL("/vuln/s3", req.url), 303);
}
