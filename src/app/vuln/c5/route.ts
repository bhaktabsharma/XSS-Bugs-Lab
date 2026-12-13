import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const user = req.nextUrl.searchParams.get("user") ?? "guest";

  // VULNERABLE: the value is concatenated directly into a JavaScript string
  // literal inside an inline <script> block, with no JS-string escaping.
  const bodyHtml = `
    <p style="font-size:13px;color:#555;">This page personalizes itself using a ?user= parameter, rendered via an inline script variable.</p>
    <div id="welcome" style="margin-top:14px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;"></div>
    <script>
      var currentUser = "${user}";
      document.getElementById('welcome').textContent = 'Welcome, ' + currentUser + '!';
    </script>
  `;

  await logVulnRequest(req, "C5", `Reflected user="${user}" into inline script string`);
  return htmlResponse(vulnPage({ title: "Personalized Dashboard", bodyHtml }));
}
