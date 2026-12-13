"use client";

import { useEffect, useState } from "react";

export function ClientVulnShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    (window as unknown as Record<string, unknown>).__labImpact = (
      labId: string
    ) => {
      fetch(`/api/labs/${labId}/impact`, { method: "POST" })
        .then((r) => r.json())
        .then((data) => {
          setBanner(`XSS confirmed — flag: ${data.flag} (copy this into the lab page)`);
        })
        .catch(() => {});
    };
  }, []);

  return (
    <div
      style={{
        fontFamily: '-apple-system, "Segoe UI", Roboto, Arial, sans-serif',
        background: "#f6f7f9",
        color: "#1a1d23",
        minHeight: "100vh",
        margin: 0,
        padding: "32px 20px",
      }}
    >
      {banner && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            background: "#14532d",
            color: "#d4f7dc",
            fontFamily: "ui-monospace, monospace",
            padding: "10px 16px",
            fontSize: 12,
            zIndex: 9999,
            wordBreak: "break-all",
          }}
        >
          {banner}
        </div>
      )}
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <div
          style={{
            fontSize: 13,
            color: "#8a8f98",
            marginBottom: 20,
            paddingBottom: 10,
            borderBottom: "1px solid #e3e5e9",
          }}
        >
          {title} <span style={{ opacity: 0.7 }}>&middot; real React component</span>
        </div>
        <div
          style={{
            background: "#fff",
            border: "1px solid #e3e5e9",
            borderRadius: 8,
            padding: 20,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
