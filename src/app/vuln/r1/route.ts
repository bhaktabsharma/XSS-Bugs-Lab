import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";

  // VULNERABLE: the search term is concatenated directly into the results
  // line with no output encoding. The input's own value attribute IS encoded
  // correctly, so this lab is specifically about the results line.
  const bodyHtml = `
    <form method="GET">
      <label style="font-size:13px;color:#555;">Search articles</label>
      <input type="text" name="q" value="${safeEncode(q)}" placeholder="e.g. cross-site scripting" />
      <button type="submit">Search</button>
    </form>
    ${q ? `<p style="margin-top:16px;">Showing results for: ${q}</p>` : ""}
  `;

  await logVulnRequest(
    req,
    "R1",
    q ? `Reflected q="${q}" into HTML body unescaped` : "Empty search, nothing reflected"
  );

  return htmlResponse(vulnPage({ title: "ArticleSearch — Knowledge Base", bodyHtml }));
}
