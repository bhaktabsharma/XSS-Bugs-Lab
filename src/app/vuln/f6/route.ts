import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { getSingleStoredValue, setSingleStoredValue } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function stripTags(input: string): string {
  return input.replace(/<[^>]*>/g, "");
}

function render(status: string | undefined) {
  return `
    <h3 style="margin-top:0;font-size:16px;">Your Status</h3>
    <div style="margin-top:10px;padding:12px;background:#f6f7f9;border-radius:6px;font-size:14px;">
      ${status || "<em style=\"color:#8a8f98;\">No status set.</em>"}
    </div>
    ${
      status
        ? `<form method="POST" action="/vuln/f6/update" style="margin-top:16px;">
             <label style="font-size:13px;color:#555;">Update your status</label>
             <input type="text" name="status" placeholder="New status" />
             <button type="submit">Update</button>
           </form>`
        : `<form method="POST" style="margin-top:16px;">
             <label style="font-size:13px;color:#555;">Set your status (new)</label>
             <input type="text" name="status" placeholder="Your status" />
             <button type="submit">Create</button>
           </form>`
    }
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const status = getSingleStoredValue(sessionId, "F6", "status");
  await logVulnRequest(req, "F6", "Rendered status (create path is sanitized, update path is not)");
  return htmlResponse(vulnPage({ title: "Your Status", bodyHtml: render(status) }));
}

// Create path — sanitized.
export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const raw = form.get("status") ?? "";
  const clean = stripTags(raw);
  setSingleStoredValue(sessionId, "F6", "status", clean);
  await logVulnRequest(req, "F6", `Create path sanitized "${raw}" -> "${clean}"`, raw);
  return NextResponse.redirect(new URL("/vuln/f6", req.url), 303);
}
