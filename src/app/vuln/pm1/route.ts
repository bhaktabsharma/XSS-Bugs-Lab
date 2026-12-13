import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Embedded Gadget Widget</h3>
  <p style="font-size:12px;color:#8a8f98;">This widget listens for postMessage updates from its embedding page and renders them live.</p>
  <div id="content" style="margin-top:12px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">Waiting for an update...</div>
  <p style="font-size:12px;margin-top:20px;border-top:1px dashed #d6d9de;padding-top:10px;">
    <a href="http://localhost:3001/pm1.html" target="_blank" rel="noopener">Simulated attacker page (http://localhost:3001)</a>
  </p>
  <script>
    // VULNERABLE: no check of event.origin at all — any window that can
    // reach this one (an embedding page, a popup, anything) can send a
    // trusted-looking update.
    window.addEventListener('message', function (event) {
      if (event.data && typeof event.data.html === 'string') {
        document.getElementById('content').innerHTML = event.data.html;
      }
    });
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "PM1",
    "Static page served — the postMessage listener (no origin check) runs entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Embedded Gadget Widget", bodyHtml }));
}
