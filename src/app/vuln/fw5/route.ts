import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Mail Merge Preview</h3>
  <p style="font-size:12px;color:#8a8f98;">Write a message template using \${ } placeholders, e.g. "Hi \${name}!" — the preview below evaluates it live.</p>
  <textarea id="tpl" rows="3" placeholder="Hi \${name}, your order is ready!" style="width:100%;"></textarea>
  <button id="renderBtn" style="margin-top:8px;">Render preview</button>
  <div id="preview" style="margin-top:14px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;"></div>
  <script>
    var data = { name: 'Alex' };

    // VULNERABLE "template engine": evaluates whatever JavaScript expression
    // appears inside \${ ... } using the Function constructor — this is not
    // safe variable substitution, it's arbitrary code evaluation.
    function renderTemplate(template, context) {
      return template.replace(/\\$\\{([^}]*)\\}/g, function (_, expr) {
        try {
          var fn = new Function('data', 'window', 'with (data) { return (' + expr + '); }');
          return fn(context, window);
        } catch (e) {
          return '';
        }
      });
    }

    document.getElementById('renderBtn').addEventListener('click', function () {
      var template = document.getElementById('tpl').value;
      document.getElementById('preview').textContent = renderTemplate(template, data);
    });
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "FW5",
    "Static page served — the naive template engine evaluates expressions entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Mail Merge Preview", bodyHtml }));
}
