import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const pageName = decodeURIComponent(slug);

  // VULNERABLE: the path segment is decoded and inserted into the breadcrumb
  // HTML with no output encoding — developers often trust path segments more
  // than query strings, which is a mistake.
  const bodyHtml = `
    <div style="font-size:13px;color:#8a8f98;margin-bottom:14px;">
      <a href="/vuln/r2">Home</a> / Docs / ${pageName}
    </div>
    <p style="font-size:14px;color:#333;">This is the documentation page for "${pageName}".</p>
  `;

  await logVulnRequest(req, "R2", `Reflected path segment "${pageName}" into breadcrumb unescaped`);

  return htmlResponse(vulnPage({ title: "DevDocs", bodyHtml }));
}
