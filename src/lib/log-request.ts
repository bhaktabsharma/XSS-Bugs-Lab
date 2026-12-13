import { NextRequest } from "next/server";
import { headers } from "next/headers";
import { logRequest } from "./db";
import { getSessionId } from "./session";

const HEADER_ALLOWLIST = [
  "user-agent",
  "referer",
  "content-type",
  "accept",
  "x-debug-header",
];

export async function logVulnRequest(
  req: NextRequest,
  labId: string,
  responseNote: string,
  requestBody?: string
) {
  try {
    const sessionId = await getSessionId();
    const headerLog: Record<string, string> = {};
    for (const key of HEADER_ALLOWLIST) {
      const v = req.headers.get(key);
      if (v) headerLog[key] = v;
    }
    logRequest(sessionId, labId, {
      method: req.method,
      url: req.nextUrl.pathname + req.nextUrl.search,
      requestHeaders: headerLog,
      requestBody,
      status: 200,
      responseNote,
      timestamp: new Date().toISOString(),
    });
  } catch {
    // Logging is best-effort only — never let it break the vulnerable page.
  }
}

// Variant for page.tsx Server Components, which don't receive a NextRequest
// object — only the next/headers APIs.
export async function logVulnPageVisit(labId: string, responseNote: string) {
  try {
    const sessionId = await getSessionId();
    const h = await headers();
    const headerLog: Record<string, string> = {};
    for (const key of HEADER_ALLOWLIST) {
      const v = h.get(key);
      if (v) headerLog[key] = v;
    }
    logRequest(sessionId, labId, {
      method: "GET",
      url: `/vuln/${labId.toLowerCase()}`,
      requestHeaders: headerLog,
      status: 200,
      responseNote,
      timestamp: new Date().toISOString(),
    });
  } catch {
    // Logging is best-effort only.
  }
}
