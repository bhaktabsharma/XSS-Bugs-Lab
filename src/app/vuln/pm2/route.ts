import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Embedded Gadget Widget (v2)</h3>
  <p style="font-size:12px;color:#8a8f98;">This version checks event.origin before trusting a message.</p>
  <div id="content" style="margin-top:12px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">Waiting for an update...</div>
  <p style="font-size:12px;margin-top:20px;border-top:1px dashed #d6d9de;padding-top:10px;">
    <a href="http://localhost:3001/pm2.html" target="_blank" rel="noopener">Simulated attacker page (http://localhost:3001)</a>
  </p>
  <script>
    // VULNERABLE: checks that event.origin CONTAINS "localhost:300" instead
    // of an exact match against the real trusted origin
    // (http://localhost:3000). Any origin sharing that prefix — including
    // http://localhost:3001 — satisfies this check too.
    window.addEventListener('message', function (event) {
      if (event.origin.indexOf('localhost:300') === -1) return;
      if (event.data && typeof event.data.html === 'string') {
        document.getElementById('content').innerHTML = event.data.html;
      }
    });
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "PM2",
    "Static page served — the postMessage listener (weak substring origin check) runs entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Embedded Gadget Widget (v2)", bodyHtml }));
}
