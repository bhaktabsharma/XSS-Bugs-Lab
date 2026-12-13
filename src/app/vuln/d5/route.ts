import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Message Composer</h3>
  <textarea id="draft" rows="4" placeholder="Start typing... your draft auto-saves"></textarea>
  <button id="previewBtn" style="margin-top:8px;">Preview draft</button>
  <div id="preview" style="margin-top:14px;"></div>
  <script>
    var draftField = document.getElementById('draft');
    draftField.value = sessionStorage.getItem('d5_draft') || '';

    draftField.addEventListener('input', function () {
      sessionStorage.setItem('d5_draft', draftField.value);
    });

    document.getElementById('previewBtn').addEventListener('click', function () {
      var saved = sessionStorage.getItem('d5_draft') || '';
      // VULNERABLE: the saved draft is rendered via innerHTML with no
      // encoding.
      document.getElementById('preview').innerHTML =
        '<div style="padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">' + saved + '</div>';
    });
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D5",
    "Static page served — draft auto-save and preview happen entirely client-side via sessionStorage"
  );
  return htmlResponse(vulnPage({ title: "Message Composer", bodyHtml }));
}
