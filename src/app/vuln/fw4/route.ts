import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { getSingleStoredValue, setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(bio: string) {
  return `
    <h3 style="margin-top:0;font-size:16px;">User Bio</h3>
    <p style="font-size:12px;color:#8a8f98;line-height:1.5;">
      This page reproduces a specific, real Angular vulnerability pattern rather than running a full Angular build (Angular's modern tooling needs a bundler, which doesn't fit this project's no-build-step approach). The component's actual TypeScript would look like:
    </p>
    <pre style="font-size:11px;background:#1a1d23;color:#d4f7dc;padding:10px;border-radius:6px;overflow-x:auto;">this.bio = this.sanitizer.bypassSecurityTrustHtml(userBio);
// template: &lt;div [innerHTML]="bio"&gt;&lt;/div&gt;</pre>
    <div id="bio-output" style="margin-top:12px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;"></div>
    <form method="POST" style="margin-top:16px;">
      <textarea name="bio" rows="2" placeholder="Tell us about yourself..."></textarea>
      <button type="submit">Save bio</button>
    </form>
    <script>
      // Reproduces exactly what [innerHTML]="bio" renders once bio has been
      // marked trusted via bypassSecurityTrustHtml — Angular's sanitizer is
      // completely skipped for a value marked trusted this way.
      document.getElementById('bio-output').innerHTML = ${JSON.stringify(bio).replace(/</g, "\\u003c")};
    </script>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const bio = getSingleStoredValue(sessionId, "FW4", "bio") ?? "";
  await logVulnRequest(req, "FW4", "Rendered bio (bypassSecurityTrustHtml pattern)");
  return htmlResponse(vulnPage({ title: "User Bio", bodyHtml: render(bio) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const bio = form.get("bio") ?? "";
  setSingleStoredValue(sessionId, "FW4", "bio", bio);
  await logVulnRequest(req, "FW4", "Stored bio unescaped (trust-bypass pattern)", bio);
  return NextResponse.redirect(new URL("/vuln/fw4", req.url), 303);
}
