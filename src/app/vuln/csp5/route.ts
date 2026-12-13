import { NextRequest } from "next/server";
import { cspVulnPage, htmlResponseWithCsp, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

// VULNERABLE: no base-uri directive, so an injected <base> tag is free to
// change what the page's relative URLs resolve against.
const CSP = "default-src 'self'; script-src 'self'; object-src 'none'";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";

  const bodyHtml = `
    <h3 style="margin-top:0;font-size:16px;">Notes (CSP-protected)</h3>
    <form method="GET">
      <input type="text" name="q" value="${safeEncode(q)}" placeholder="Search notes..." />
      <button type="submit">Search</button>
    </form>
    ${q ? `<p style="margin-top:16px;">Showing results for: ${q}</p>` : ""}
    <pre style="margin-top:20px;font-size:11px;background:#1a1d23;color:#d4f7dc;padding:10px;border-radius:6px;">Content-Security-Policy: ${CSP}</pre>
    <script src="/csp5-app.js"></script>
  `;

  await logVulnRequest(req, "CSP5", `Reflected q="${q}" unescaped, CSP sent: ${CSP} (no base-uri)`);
  return htmlResponseWithCsp(cspVulnPage({ title: "Notes (CSP-protected)", bodyHtml }), CSP);
}
