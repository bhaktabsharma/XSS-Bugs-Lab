import { NextRequest } from "next/server";
import { cspVulnPage, htmlResponseWithCsp, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const CSP = "default-src 'self'; script-src 'self' http://localhost:3001; object-src 'none'";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";

  const bodyHtml = `
    <h3 style="margin-top:0;font-size:16px;">Analytics Demo (CSP-protected)</h3>
    <p style="font-size:12px;color:#8a8f98;">script-src allows 'self' and one partner analytics domain, http://localhost:3001 — nothing else.</p>
    <form method="GET">
      <input type="text" name="q" value="${safeEncode(q)}" placeholder="Search..." />
      <button type="submit">Search</button>
    </form>
    ${q ? `<p style="margin-top:16px;">Showing results for: ${q}</p>` : ""}
    <pre style="margin-top:20px;font-size:11px;background:#1a1d23;color:#d4f7dc;padding:10px;border-radius:6px;">Content-Security-Policy: ${CSP}</pre>
  `;

  await logVulnRequest(req, "CSP3", `Reflected q="${q}" unescaped, CSP sent: ${CSP}`);
  return htmlResponseWithCsp(cspVulnPage({ title: "Analytics Demo (CSP-protected)", bodyHtml }), CSP);
}
