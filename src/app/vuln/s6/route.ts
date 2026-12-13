import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

function render(reviews: { value: string; created_at: string }[]) {
  const list = reviews.length
    ? reviews
        .map(
          (r) =>
            `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;">&#9733;&#9733;&#9733;&#9733;&#9733; &mdash; ${r.value}</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No reviews yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Trailrunner Waterproof Backpack — $89</h3>
    <p style="font-size:14px;color:#333;border-bottom:1px solid #eee;padding-bottom:12px;">28L capacity, hidden rain cover, padded laptop sleeve.</p>
    <h4 style="font-size:14px;margin-bottom:6px;">Customer reviews</h4>
    ${list}
    <form method="POST" style="margin-top:16px;">
      <textarea name="review" rows="3" placeholder="Write a review..."></textarea>
      <button type="submit">Post review</button>
    </form>
  `;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const reviews = getStoredItems(sessionId, "S6", "reviews");
  await logVulnRequest(req, "S6", `Rendered ${reviews.length} stored review(s) unescaped`);
  return htmlResponse(vulnPage({ title: "ShopFast — Product", bodyHtml: render(reviews) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const review = form.get("review") ?? "";
  if (review.trim()) addStoredItem(sessionId, "S6", "reviews", review);
  await logVulnRequest(req, "S6", "Stored new review unescaped", review);
  return NextResponse.redirect(new URL("/vuln/s6", req.url), 303);
}
