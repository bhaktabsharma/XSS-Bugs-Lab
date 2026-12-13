import { NextRequest, NextResponse } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";
import { addStoredItem, getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";

// Filters the literal lowercase substring "script" only (case-sensitive) —
// and the filtered result is then inserted into a quoted HTML attribute,
// not the page body.
function filterKeyword(input: string): string {
  return input.split("script").join("");
}

function render(reviews: { value: string; created_at: string }[]) {
  const list = reviews.length
    ? reviews
        .map(
          (r) =>
            `<div style="border-top:1px solid #eee;padding:10px 0;font-size:14px;" title="${filterKeyword(r.value)}">&#9733;&#9733;&#9733;&#9733;&#9733; &mdash; hover to see full review</div>`
        )
        .join("")
    : `<p style="font-size:13px;color:#8a8f98;">No reviews yet.</p>`;

  return `
    <h3 style="margin-top:0;font-size:16px;">Trailrunner Waterproof Backpack — $89</h3>
    <p style="font-size:14px;color:#333;border-bottom:1px solid #eee;padding-bottom:12px;">28L capacity, hidden rain cover.</p>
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
  const reviews = getStoredItems(sessionId, "BB4", "reviews");
  await logVulnRequest(req, "BB4", `Rendered ${reviews.length} filtered review(s) in a title attribute`);
  return htmlResponse(vulnPage({ title: "Marketplace — Product", bodyHtml: render(reviews) }));
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const review = form.get("review") ?? "";
  if (review.trim()) addStoredItem(sessionId, "BB4", "reviews", review);
  await logVulnRequest(req, "BB4", "Stored new review (filtered at render time)", review);
  return NextResponse.redirect(new URL("/vuln/bb4", req.url), 303);
}
