import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category") ?? "all";
  const sort = req.nextUrl.searchParams.get("sort") ?? "relevance";

  // category is properly encoded — this parameter is safe no matter what
  // you send it.
  //
  // VULNERABLE: sort is reflected with no encoding at all. The developer
  // assumed it was "safe" because in the UI it only ever comes from a
  // <select> dropdown — but nothing stops a client from sending any value
  // directly to the server, bypassing that dropdown entirely.
  const bodyHtml = `
    <p style="font-size:13px;color:#555;">Filters applied:</p>
    <ul style="font-size:14px;">
      <li>Category: ${safeEncode(category)}</li>
      <li>Sort: ${sort}</li>
    </ul>
    <form method="GET">
      <select name="category">
        <option value="all">All</option>
        <option value="shoes">Shoes</option>
        <option value="bags">Bags</option>
      </select>
      <select name="sort">
        <option value="relevance">Relevance</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
      </select>
      <button type="submit">Apply</button>
    </form>
  `;

  await logVulnRequest(
    req,
    "R8",
    `category (encoded)="${category}", sort (NOT encoded)="${sort}"`
  );

  return htmlResponse(vulnPage({ title: "Product Filters — ShopFast", bodyHtml }));
}
