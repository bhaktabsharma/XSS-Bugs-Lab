import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get("name") ?? "Wireless Mouse";

  // VULNERABLE: "JSON" is built by hand via string concatenation (not a real
  // JSON encoder), and even a real JSON encoder alone wouldn't help here —
  // the HTML parser looks for the literal characters </script> to end a
  // script block, regardless of what's syntactically "inside" the JSON.
  const bodyHtml = `
    <p style="font-size:13px;color:#555;">Product data is embedded for the page's JavaScript to read:</p>
    <div id="product-name" style="margin-top:14px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;"></div>
    <script>
      var product = {"name": "${name}", "price": 24.99};
      document.getElementById('product-name').textContent = product.name + ' — $' + product.price;
    </script>
  `;

  await logVulnRequest(req, "C8", `Embedded name="${name}" into JSON-in-<script> via string concat`);
  return htmlResponse(vulnPage({ title: "Product Page", bodyHtml }));
}
