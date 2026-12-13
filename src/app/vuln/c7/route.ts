import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

export async function GET(req: NextRequest) {
  const accent = req.nextUrl.searchParams.get("accent") ?? "#2563eb";

  // VULNERABLE: the accent color is inserted directly into a <style> block
  // with no validation or encoding. You cannot execute JavaScript *as CSS* in
  // a modern browser, but nothing stops the literal sequence </style> from
  // appearing in the value and closing the block early.
  const bodyHtml = `
    <p style="font-size:13px;color:#555;">Pick an accent color for the badge below:</p>
    <form method="GET">
      <input type="text" name="accent" value="#2563eb" placeholder="#hex or CSS color" />
      <button type="submit">Apply</button>
    </form>
    <style>
      .badge { display:inline-block; margin-top:16px; padding:6px 14px; border-radius:999px; color:#fff; background: ${accent}; }
    </style>
    <span class="badge">Featured</span>
  `;

  await logVulnRequest(req, "C7", `Reflected accent="${accent}" into <style> block unescaped`);
  return htmlResponse(vulnPage({ title: "Theme Picker", bodyHtml }));
}
