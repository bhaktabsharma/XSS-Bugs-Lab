import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(files: { value: string; created_at: string }[]) {
  const list = files.length
    ? files
        .map(
          (f) =>
            `<div style="border-top:1px solid #eee;padding:8px 0;font-size:14px;">&#128196; ${f.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No files uploaded yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Shared Files</h3>
    ${list}
    <form method="POST" style="margin-top:16px;">
      <label style="font-size:13px;color:#555;">Upload a file (name only, for this lab)</label>
      <input type="text" name="filename" placeholder="e.g. quarterly-report.pdf" />
      <button type="submit">Upload</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const files = getStoredItems(sessionId, "S7", "files");
  await logVulnRequest(req, "S7", `Rendered ${files.length} stored file name(s) unescaped`);
  return htmlResponse(vulnPage({ title: "Shared Files — TeamDrive", bodyHtml: render(files) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const filename = form.get("filename") ?? "";
  if (filename.trim()) addStoredItem(sessionId, "S7", "files", filename);
  await logVulnRequest(req, "S7", "Stored new file name unescaped", filename);
  return NextResponse.redirect(new URL("/vuln/s7", req.url), 303);
}
