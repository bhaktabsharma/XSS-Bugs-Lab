import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { getSingleStoredValue, setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(bio: string) {
  return `
    <div style="display:flex;gap:14px;align-items:center;margin-bottom:16px;">
      <div style="width:48px;height:48px;border-radius:50%;background:#e3e5e9;"></div>
      <div>
        <div style="font-weight:600;font-size:15px;">you</div>
        <div style="font-size:13px;color:#8a8f98;">Member since today</div>
      </div>
    </div>
    <div style="font-size:14px;color:#333;padding:12px;background:#f6f7f9;border-radius:6px;">
      ${bio || "<em style=\"color:#8a8f98;\">No bio set yet.</em>"}
    </div>
    <form method="POST" style="margin-top:16px;">
      <label style="font-size:13px;color:#555;">Edit your bio</label>
      <textarea name="bio" rows="2" placeholder="Tell us about yourself..."></textarea>
      <button type="submit">Save bio</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const bio = getSingleStoredValue(sessionId, "S2", "bio") ?? "";
  await logVulnRequest(req, "S2", "Rendered stored bio unescaped");
  return htmlResponse(vulnPage({ title: "Your Profile", bodyHtml: render(bio) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const bio = form.get("bio") ?? "";
  setSingleStoredValue(sessionId, "S2", "bio", bio);
  await logVulnRequest(req, "S2", "Stored new bio unescaped", bio);
  return NextResponse.redirect(new URL("/vuln/s2", req.url), 303);
}
