import { NextRequest } from "next/server";
import { vulnPage, htmlResponse, safeEncode } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

function form(prefill = "") {
  return `
    <form method="POST">
      <label style="font-size:13px;color:#555;">Send us feedback</label>
      <textarea name="message" rows="4" placeholder="What did you think?">${safeEncode(prefill)}</textarea>
      <button type="submit">Submit feedback</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  await logVulnRequest(req, "R3", "Rendered empty feedback form");
  return htmlResponse(
    vulnPage({ title: "Feedback — Acme Support", bodyHtml: form() })
  );
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const contentType = req.headers.get("content-type") ?? "";
  let message = "";

  if (contentType.includes("application/x-www-form-urlencoded")) {
    message = new URLSearchParams(raw).get("message") ?? "";
  } else if (contentType.includes("application/json")) {
    try {
      message = JSON.parse(raw)?.message ?? "";
    } catch {
      message = "";
    }
  } else {
    message = raw;
  }

  // VULNERABLE: the submitted feedback message is echoed directly into the
  // confirmation HTML with no output encoding. This is reflected XSS via a
  // POST body, not a query string — the URL bar shows nothing suspicious.
  const bodyHtml = `
    <p style="color:#14532d;font-size:14px;">Thanks for your feedback: ${message}</p>
    ${form()}
  `;

  await logVulnRequest(req, "R3", `Reflected feedback message unescaped`, message);

  return htmlResponse(
    vulnPage({ title: "Feedback — Acme Support", bodyHtml })
  );
}
