import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const { path } = await params;
  const requestedPath = "/" + (path?.join("/") ?? "");
  const decodedPath = decodeURIComponent(requestedPath);

  // VULNERABLE: the 404 handler was written separately from the main routes
  // and echoes the requested path directly into the error message with no
  // output encoding — error/exception code paths are often overlooked during
  // security review because they don't feel like "real" application logic.
  const bodyHtml = `
    <h3 style="margin-top:0;font-size:16px;">404 — Page not found</h3>
    <p style="font-size:14px;color:#555;">The page ${decodedPath} was not found on this server.</p>
    <p style="font-size:12px;color:#8a8f98;">Try one of our <a href="/vuln/r5">valid pages</a> instead.</p>
  `;

  await logVulnRequest(
    req,
    "R5",
    `Reflected requested path "${decodedPath}" into 404 message unescaped`
  );

  return htmlResponse(vulnPage({ title: "404 Not Found", bodyHtml }), 404);
}
