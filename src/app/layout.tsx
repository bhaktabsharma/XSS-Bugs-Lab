import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "XSS Lab — Cross-Site Scripting Practice Academy",
  description:
    "A hands-on, self-hosted lab for practicing Cross-Site Scripting from beginner to pro.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-void text-ink-primary">
        {children}
      </body>
    </html>
  );
}
