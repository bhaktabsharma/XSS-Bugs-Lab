import { NextRequest } from "next/server";
import { cspVulnPage, htmlResponseWithCsp } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const CSP = "default-src 'self'; script-src 'self' 'unsafe-eval'; object-src 'none'";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Calculator (CSP-protected)</h3>
  <p style="font-size:12px;color:#8a8f98;">This CSP does NOT include unsafe-inline — try injecting a plain &lt;script&gt; tag via devtools and check the console for a CSP violation.</p>
  <input type="text" id="expr" placeholder="e.g. 2 + 2" />
  <button id="calcBtn">Calculate</button>
  <div id="result" style="margin-top:12px;font-size:14px;"></div>
  <pre style="margin-top:20px;font-size:11px;background:#1a1d23;color:#d4f7dc;padding:10px;border-radius:6px;">Content-Security-Policy: ${CSP}</pre>
  <script src="/csp2-calc.js"></script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(req, "CSP2", `Static page served, CSP sent: ${CSP}`);
  return htmlResponseWithCsp(cspVulnPage({ title: "Calculator (CSP-protected)", bodyHtml }), CSP);
}
