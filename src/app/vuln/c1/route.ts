import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const note = req.nextUrl.searchParams.get("note") ?? "";

  const bodyHtml = `
    <h3 style="margin-top:0;font-size:16px;">Quick Notes</h3>
    <form method="GET">
      <input type="text" name="note" value="${safeEncode(note)}" placeholder="Type a note..." />
      <button type="submit">Save</button>
    </form>
    ${note ? `<div style="margin-top:16px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">${note}</div>` : ""}
  `;

  await logVulnRequest(req, "C1", note ? `Reflected note into HTML body unescaped` : "No note");
  return htmlResponse(vulnPage({ title: "Quick Notes", bodyHtml }));
}
