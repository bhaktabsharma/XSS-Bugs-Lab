import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const next = req.nextUrl.searchParams.get("next") ?? "/vuln/r6/account";

  // VULNERABLE: the destination is HTML-encoded (so it can't break out of
  // the attribute) but its *scheme* is never validated, so a javascript:
  // URL is accepted and placed straight into href. HTML-encoding alone does
  // not make a URL context safe.
  const bodyHtml = `
    <p style="font-size:14px;color:#14532d;">You have signed in successfully.</p>
    <p style="font-size:14px;"><a href="${safeEncode(next)}">Continue to your account &rarr;</a></p>
  `;

  await logVulnRequest(req, "R6", `Reflected next="${next}" into href (scheme not validated)`);

  return htmlResponse(vulnPage({ title: "Signed in — CloudPortal", bodyHtml }));
}
