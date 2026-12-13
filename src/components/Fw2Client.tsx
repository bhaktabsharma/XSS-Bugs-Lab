"use client";

import { useEffect, useRef, useState } from "react";
import { ClientVulnShell } from "@/components/ClientVulnShell";

export function Fw2Client() {
  const noteRef = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState("");

  useEffect(() => {
    // VULNERABLE: reaching through a ref to write directly to the DOM node
    // bypasses JSX's automatic escaping entirely — this is functionally
    // identical to plain innerHTML, because it is plain innerHTML.
    if (noteRef.current) {
      noteRef.current.innerHTML = note;
    }
  }, [note]);

  return (
    <ClientVulnShell title="Notes Widget">
      <h3 style={{ marginTop: 0, fontSize: 16 }}>Notes Widget</h3>
      <p style={{ fontSize: 12, color: "#8a8f98" }}>
        This note is written to the DOM via a ref in a useEffect, not
        through normal JSX rendering.
      </p>
      <div
        ref={noteRef}
        style={{
          marginTop: 10,
          padding: 12,
          background: "#f6f7f9",
          borderRadius: 6,
          fontSize: 14,
          minHeight: 20,
        }}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setNote(draft);
        }}
        style={{ marginTop: 16 }}
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a note..."
          style={{ width: "100%" }}
        />
        <button type="submit" style={{ marginTop: 6 }}>
          Save note
        </button>
      </form>
    </ClientVulnShell>
  );
}
