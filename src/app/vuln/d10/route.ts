import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Notifications</h3>
  <p style="font-size:13px;color:#555;">Add #message to the URL to push a new notification.</p>
  <div id="notifications" style="margin-top:12px;"></div>
  <script>
    var msg = decodeURIComponent(location.hash.slice(1));
    if (msg) {
      var list = document.getElementById('notifications');
      // VULNERABLE: insertAdjacentHTML parses and inserts raw HTML just
      // like innerHTML would — it's just a different-looking API, which
      // makes it easy to miss during a quick code review.
      list.insertAdjacentHTML('beforeend',
        '<div style="padding:10px;background:#f6f7f9;border-radius:6px;font-size:14px;margin-bottom:8px;">' + msg + '</div>'
      );
    }
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D10",
    "Static page served — the vulnerability happens client-side via location.hash and insertAdjacentHTML"
  );
  return htmlResponse(vulnPage({ title: "Notifications", bodyHtml }));
}
