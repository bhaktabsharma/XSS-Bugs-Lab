import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get("name") ?? "friend";

  // VULNERABLE: the name is concatenated directly into a JavaScript string
  // literal inside an inline event handler attribute, with no JS-string
  // escaping. The surrounding HTML-attribute quotes ARE present (double
  // quotes), so angle brackets don't help here — the JS string itself needs
  // to be broken out of using a matching single quote.
  const bodyHtml = `
    <p style="font-size:13px;color:#555;">Enter your name for a personalized greeting:</p>
    <form method="GET">
      <input type="text" name="name" value="friend" placeholder="Your name" />
      <button type="submit">Update</button>
    </form>
    <button onclick="greet('${name}')" style="margin-top:16px;padding:10px 18px;">Click to greet</button>
    <script>
      function greet(n) { document.title = 'Hello, ' + n; }
    </script>
  `;

  await logVulnRequest(req, "C4", `Reflected name="${name}" into inline onclick JS string`);
  return htmlResponse(vulnPage({ title: "Greeting Card", bodyHtml }));
}
