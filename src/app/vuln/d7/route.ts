import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Email Signature Editor</h3>
  <label style="font-size:13px;color:#555;">Your signature</label>
  <input type="text" id="sig" placeholder="e.g. Best regards, Alex" />
  <p style="font-size:12px;color:#8a8f98;margin-top:6px;">Live preview updates as you type:</p>
  <div id="preview" style="margin-top:10px;padding:14px;border:1px dashed #d6d9de;border-radius:6px;"></div>
  <script>
    var input = document.getElementById('sig');
    var preview = document.getElementById('preview');

    function update() {
      // VULNERABLE: a client-side template literal wraps the input in
      // formatting HTML and assigns it to innerHTML with no encoding.
      var template = '<em style="color:#555;">— ' + input.value + '</em>';
      preview.innerHTML = template;
    }

    input.addEventListener('input', update);
    update();
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D7",
    "Static page served — live preview template rendering happens entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Signature Editor", bodyHtml }));
}
