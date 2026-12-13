"use client";

import { ClientVulnShell } from "@/components/ClientVulnShell";
import { postFw1Comment } from "@/app/vuln/fw1/actions";

export function Fw1Client({
  comments,
}: {
  comments: { value: string; created_at: string }[];
}) {
  return (
    <ClientVulnShell title="Comment Box">
      <h3 style={{ marginTop: 0, fontSize: 16 }}>Comment Box</h3>
      <p style={{ fontSize: 12, color: "#8a8f98" }}>
        Comments are rendered using{" "}
        <code>dangerouslySetInnerHTML</code> — React&apos;s explicit
        opt-out of its default auto-escaping.
      </p>

      {comments.length === 0 && (
        <p style={{ fontSize: 13, color: "#8a8f98" }}>No comments yet.</p>
      )}
      {comments.map((c, i) => (
        // VULNERABLE: raw stored comment text rendered with no sanitization.
        <div
          key={i}
          style={{
            borderTop: "1px solid #eee",
            padding: "10px 0",
            fontSize: 14,
          }}
          dangerouslySetInnerHTML={{ __html: c.value }}
        />
      ))}

      <form action={postFw1Comment} style={{ marginTop: 16 }}>
        <textarea
          name="comment"
          rows={3}
          placeholder="Add a comment..."
          style={{ width: "100%" }}
        />
        <button type="submit">Post comment</button>
      </form>
    </ClientVulnShell>
  );
}
