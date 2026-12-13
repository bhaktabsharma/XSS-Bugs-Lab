import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Outbound Link Page</h3>
  <p style="font-size:13px;color:#555;">This page's own URL becomes the "referrer" for whatever page you click through to.</p>
  <p style="margin-top:16px;"><a href="/vuln/d6">Continue to destination &rarr;</a></p>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(req, "D6", "Rendered outbound link page (this page's own URL becomes the referrer)");
  return htmlResponse(vulnPage({ title: "Outbound Link", bodyHtml }));
}
