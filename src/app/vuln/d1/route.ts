import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Welcome</h3>
  <p style="font-size:13px;color:#555;">Add #yourname to the URL and this page will greet you by name.</p>
  <div id="greeting" style="margin-top:14px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;"></div>
  <script>
    // VULNERABLE: location.hash is never sent to the server at all — this
    // reads it and inserts it into the page purely client-side.
    var name = decodeURIComponent(location.hash.slice(1));
    document.getElementById('greeting').innerHTML = name
      ? 'Hello, ' + name + '!'
      : '<em style="color:#8a8f98;">No name in the URL fragment yet.</em>';
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D1",
    "Static page served — the vulnerability happens client-side via location.hash, which never reaches the server"
  );
  return htmlResponse(vulnPage({ title: "Welcome Widget", bodyHtml }));
}
