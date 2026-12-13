import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const label = req.nextUrl.searchParams.get("label") ?? "Click me";

  // VULNERABLE: the label is inserted into a quoted HTML attribute with no
  // encoding at all, so a double-quote in the input ends the attribute early.
  const bodyHtml = `
    <p style="font-size:13px;color:#555;">Set a custom tooltip for the icon button:</p>
    <form method="GET">
      <input type="text" name="label" value="Click me" placeholder="Tooltip text" />
      <button type="submit">Update</button>
    </form>
    <div style="margin-top:16px;">
      <button title="${label}" style="padding:10px 18px;">&#9733; Icon button</button>
    </div>
  `;

  await logVulnRequest(req, "C2", `Reflected label="${label}" into title attribute unescaped`);
  return htmlResponse(vulnPage({ title: "Icon Picker", bodyHtml }));
}
