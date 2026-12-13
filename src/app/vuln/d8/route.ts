import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Quick Jump</h3>
  <p style="font-size:13px;color:#555;">Add ?dest= to the URL and this page will navigate you there automatically.</p>
  <div id="status" style="margin-top:12px;font-size:13px;color:#8a8f98;"></div>
  <script>
    var params = new URLSearchParams(location.search);
    var dest = params.get('dest');
    var status = document.getElementById('status');
    if (dest) {
      status.textContent = 'Jumping to: ' + dest;
      // VULNERABLE: the destination is assigned directly to location.href
      // with no validation of its scheme, so a javascript: URL executes
      // immediately instead of navigating anywhere.
      window.location.href = dest;
    } else {
      status.textContent = 'No destination set.';
    }
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D8",
    "Static page served — navigation happens client-side via an unvalidated location.href assignment"
  );
  return htmlResponse(vulnPage({ title: "Quick Jump", bodyHtml }));
}
