import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  // Next.js has already URL-decoded this once automatically.
  const onceDecoded = req.nextUrl.searchParams.get("message") ?? "";

  // VULNERABLE FILTER: checks for "<script" AFTER the first decode, but
  // BEFORE a second, redundant decode step that happens further down.
  const looksDangerous = /<script/i.test(onceDecoded);

  let finalMessage = onceDecoded;
  let blocked = false;

  if (looksDangerous) {
    blocked = true;
    finalMessage = "[blocked]";
  } else {
    // BUG: a second decode pass runs AFTER the filter already gave this
    // value a pass, revealing anything that was double-encoded.
    try {
      finalMessage = decodeURIComponent(onceDecoded);
    } catch {
      finalMessage = onceDecoded;
    }
  }

  const bodyHtml = `
    <h3 style="margin-top:0;font-size:16px;">Redirect Notice</h3>
    <p style="font-size:13px;color:#555;">${blocked ? safeEncode(finalMessage) : finalMessage}</p>
    <p style="font-size:12px;color:#8a8f98;margin-top:14px;">Add ?message= to the URL to customize this notice.</p>
  `;

  await logVulnRequest(
    req,
    "F4",
    `once-decoded="${onceDecoded}", blocked=${blocked}, final="${finalMessage}"`
  );

  return htmlResponse(vulnPage({ title: "Redirect Notice", bodyHtml }));
}
