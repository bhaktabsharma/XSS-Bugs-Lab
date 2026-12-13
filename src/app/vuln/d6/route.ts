import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Destination Page</h3>
  <div id="referrer-banner" style="margin-top:12px;"></div>
  <script>
    // VULNERABLE: document.referrer (the full URL of whatever page linked
    // here, including its query string) is inserted via innerHTML with no
    // encoding.
    var ref = document.referrer;
    document.getElementById('referrer-banner').innerHTML = ref
      ? '<div style="padding:10px;background:#f6f7f9;border-radius:6px;font-size:13px;word-break:break-all;">You arrived here from: ' + ref + '</div>'
      : '<p style="font-size:13px;color:#8a8f98;">No referrer detected (try arriving via a link from another page).</p>';
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D6",
    "Static page served — document.referrer is read and rendered entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Destination Page", bodyHtml }));
}
