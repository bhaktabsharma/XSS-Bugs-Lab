import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const returnTo = req.nextUrl.searchParams.get("returnTo") ?? "/vuln/c6";

  // The value IS HTML-encoded before insertion (so quotes/brackets can't
  // break out of the attribute) — but its scheme is never validated, so a
  // javascript: URL is accepted just fine as a plain string value.
  const bodyHtml = `
    <p style="font-size:13px;color:#555;">Share this page — the return link below is generated from your current returnTo parameter.</p>
    <p style="margin-top:16px;"><a href="${safeEncode(returnTo)}" style="font-size:14px;">&#8592; Back to where you came from</a></p>
  `;

  await logVulnRequest(req, "C6", `Reflected returnTo="${returnTo}" into href (scheme unchecked)`);
  return htmlResponse(vulnPage({ title: "Share This Page", bodyHtml }));
}
