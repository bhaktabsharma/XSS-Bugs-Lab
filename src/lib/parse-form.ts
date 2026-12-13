import { NextRequest } from "next/server";

export async function parseFormBody(
  req: NextRequest
): Promise<URLSearchParams> {
  const contentType = req.headers.get("content-type") ?? "";
  const raw = await req.text();

  if (contentType.includes("application/json")) {
    try {
      const obj = JSON.parse(raw) as Record<string, string>;
      return new URLSearchParams(obj);
    } catch {
      return new URLSearchParams();
    }
  }

  return new URLSearchParams(raw);
}
