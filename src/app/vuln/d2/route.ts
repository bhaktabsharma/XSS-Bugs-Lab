import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Personalized Greeting</h3>
  <p style="font-size:13px;color:#555;">Add ?name=yourname to the URL.</p>
  <div id="output"></div>
  <script>
    // VULNERABLE: location.search is read client-side and written straight
    // into the page with document.write — the server response is identical
    // no matter what the query string contains.
    var params = new URLSearchParams(location.search);
    var name = params.get('name');
    if (name) {
      document.write('<p style="font-size:14px;">Hello, ' + name + '!</p>');
    } else {
      document.write('<p style="font-size:13px;color:#8a8f98;">No name parameter yet.</p>');
    }
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D2",
    "Static page served regardless of query string — document.write runs client-side after load"
  );
  return htmlResponse(vulnPage({ title: "Personalized Greeting", bodyHtml }));
}
