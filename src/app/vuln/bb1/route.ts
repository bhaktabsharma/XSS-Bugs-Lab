import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const category = req.nextUrl.searchParams.get("category") ?? "all";
  const sort = req.nextUrl.searchParams.get("sort") ?? "relevance";

  const bodyHtml = `
    <h3 style="margin-top:0;font-size:16px;">Internal Docs Search</h3>
    <form method="GET">
      <input type="text" name="q" value="${safeEncode(q)}" placeholder="Search documentation..." />
      <select name="category">
        <option value="all">All categories</option>
        <option value="api">API</option>
        <option value="guides">Guides</option>
      </select>
      <select name="sort">
        <option value="relevance">Relevance</option>
        <option value="date">Date</option>
        <option value="title">Title</option>
      </select>
      <button type="submit">Search</button>
    </form>
    <div style="margin-top:16px;font-size:13px;color:#555;">
      <p>Query: ${q ? safeEncode(q) : "<em>(none)</em>"}</p>
      <p>Category: ${safeEncode(category)}</p>
      <p>Sort: ${sort}</p>
    </div>
  `;

  await logVulnRequest(req, "BB1", `q(safe)="${q}" category(safe)="${category}" sort(NOT safe)="${sort}"`);
  return htmlResponse(vulnPage({ title: "Internal Docs Search", bodyHtml }));
}
