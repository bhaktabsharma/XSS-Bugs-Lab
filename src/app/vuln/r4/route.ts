import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

// VULNERABLE (partial) encoder: encodes & but forgets the double-quote
// character, which is the one that actually matters inside a quoted
// attribute. This mirrors a real class of bugs where a general "encode
// dangerous HTML" helper is reused for attribute context without adjusting
// it for the quote character that terminates the attribute.
function partialEncode(input: string): string {
  return input.replace(/&/g, "&amp;");
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";

  const bodyHtml = `
    <p style="font-size:13px;color:#555;">Your last saved search:</p>
    <input type="text" name="q" value="${partialEncode(q)}" />
    <p style="font-size:12px;color:#8a8f98;margin-top:14px;">This field is read-only display — it just shows what you searched for last time.</p>
  `;

  await logVulnRequest(
    req,
    "R4",
    q ? `Reflected q="${q}" into value attribute (quote not encoded)` : "No saved search"
  );

  return htmlResponse(vulnPage({ title: "SavedSearch — ShopFast", bodyHtml }));
}
