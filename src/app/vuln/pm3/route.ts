import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Dashboard</h3>
  <p style="font-size:12px;color:#8a8f98;">Embeds a real third-party widget (served from a different origin, http://localhost:3001) below. Messages from the top-level app are validated correctly — messages relayed from the embedded widget are not.</p>
  <div id="content" style="margin:12px 0;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">Waiting for an update...</div>
  <iframe id="widget" src="http://localhost:3001/pm3-widget.html" style="width:100%;height:130px;border:1px solid #e3e5e9;border-radius:8px;"></iframe>
  <script>
    var widgetFrame = document.getElementById('widget');

    window.addEventListener('message', function (event) {
      // Path 1: messages from the top-level page — properly validated.
      if (event.source === window.top) {
        if (event.origin !== window.location.origin) return;
        return; // handled correctly, nothing further to do for this lab
      }

      // Path 2 — VULNERABLE: messages relayed from the embedded widget
      // iframe are trusted with NO origin check at all, even though that
      // widget is loaded from a completely different origin.
      if (event.source === widgetFrame.contentWindow) {
        if (event.data && typeof event.data.html === 'string') {
          document.getElementById('content').innerHTML = event.data.html;
        }
      }
    });
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "PM3",
    "Static page served — embeds a real third-party widget from http://localhost:3001; messages relayed from it are unchecked"
  );
  return htmlResponse(vulnPage({ title: "Dashboard", bodyHtml }));
}
