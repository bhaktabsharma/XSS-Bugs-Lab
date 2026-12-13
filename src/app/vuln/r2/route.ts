import { vulnPage, htmlResponse } from "@/lib/vuln-template";

export async function GET() {
  const bodyHtml = `
    <p style="font-size:14px;color:#333;">Browse documentation pages:</p>
    <ul>
      <li><a href="/vuln/r2/docs/getting-started">Getting Started</a></li>
      <li><a href="/vuln/r2/docs/authentication">Authentication</a></li>
      <li><a href="/vuln/r2/docs/api-reference">API Reference</a></li>
    </ul>
    <p style="font-size:13px;color:#8a8f98;margin-top:16px;">Tip: the page title in the breadcrumb is derived directly from the URL path segment.</p>
  `;
  return htmlResponse(vulnPage({ title: "DevDocs", bodyHtml }));
}
