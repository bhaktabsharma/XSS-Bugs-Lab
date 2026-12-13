import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const theme = req.nextUrl.searchParams.get("theme") ?? "default";

  // VULNERABLE: the class name is inserted with NO surrounding quotes at
  // all. Note the text label below is safely encoded — the injection point
  // is specifically the unquoted class attribute.
  const bodyHtml = `
    <p style="font-size:13px;color:#555;">Pick a theme class name for the preview box:</p>
    <form method="GET">
      <input type="text" name="theme" value="default" placeholder="theme-name" />
      <button type="submit">Apply</button>
    </form>
    <div class=${theme} id="preview" style="margin-top:16px;padding:20px;border:1px dashed #d6d9de;border-radius:6px;">
      Preview area (class: ${safeEncode(theme)})
    </div>
  `;

  await logVulnRequest(req, "C3", `Reflected theme="${theme}" into unquoted class attribute`);
  return htmlResponse(vulnPage({ title: "Theme Customizer", bodyHtml }));
}
