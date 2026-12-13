import { NextRequest } from "next/server";
import { cspVulnPage, htmlResponseWithCsp, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

// VULNERABLE: this should be crypto.randomUUID() (or similar) generated
// FRESH on every single request. Hardcoding it means every response — and
// therefore every visitor, including an attacker testing the page once —
// gets the exact same nonce value.
const STATIC_NONCE = "static-nonce-value";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const csp = `default-src 'self'; script-src 'self' 'nonce-${STATIC_NONCE}'; object-src 'none'`;

  const bodyHtml = `
    <h3 style="margin-top:0;font-size:16px;">Search (nonce-protected)</h3>
    <form method="GET">
      <input type="text" name="q" value="${safeEncode(q)}" placeholder="Search..." />
      <button type="submit">Search</button>
    </form>
    ${q ? `<p style="margin-top:16px;">Showing results for: ${q}</p>` : ""}
    <pre style="margin-top:20px;font-size:11px;background:#1a1d23;color:#d4f7dc;padding:10px;border-radius:6px;">Content-Security-Policy: ${csp}</pre>
    <script nonce="${STATIC_NONCE}">
      // A legitimate inline script, allowed because its nonce matches the
      // policy. Reload this page (or view source) and check: does the
      // nonce value ever change?
    </script>
  `;

  await logVulnRequest(req, "CSP4", `Reflected q="${q}" unescaped, CSP sent: ${csp}`);
  return htmlResponseWithCsp(cspVulnPage({ title: "Search (nonce-protected)", bodyHtml }), csp);
}
