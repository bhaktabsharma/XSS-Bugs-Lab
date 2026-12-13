import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "(none provided)";

  // VULNERABLE: the request's User-Agent header is reflected into the debug
  // page with no output encoding. Any attacker-controlled request header is
  // just as exploitable as a query parameter once it's reflected — headers
  // are not inherently "trusted" data.
  const bodyHtml = `
    <h3 style="margin-top:0;font-size:15px;">Request debug info</h3>
    <p style="font-size:13px;color:#555;">User-Agent: ${ua}</p>
    <p style="font-size:12px;color:#8a8f98;margin-top:16px;">
      This page is meant for internal troubleshooting of client compatibility issues.
      To set a custom User-Agent, use your browser's devtools network conditions
      panel or a tool like curl, then load this page in a real browser tab.
    </p>
  `;

  await logVulnRequest(req, "R7", `Reflected User-Agent header unescaped`);

  return htmlResponse(vulnPage({ title: "Request Debug — Internal Tools", bodyHtml }));
}
