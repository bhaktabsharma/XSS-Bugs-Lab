import { cookies } from "next/headers";
import { ensureSession } from "./db";
import { SESSION_COOKIE_NAME } from "./session-constants";

export { SESSION_COOKIE_NAME };

/**
 * This app is a single local learner's practice environment (no password
 * login, per the approved plan). We still track a session id so progress /
 * XP / per-lab state is stored server-side and survives restarts, and so the
 * same mechanism could support multiple browser profiles later without a
 * redesign.
 *
 * The cookie itself is created in middleware.ts (the only place Next.js
 * allows setting cookies ahead of a page render). Server Components and
 * Route Handlers just read it here — by the time any of them run, middleware
 * has already guaranteed it exists.
 */
export async function getSessionId(): Promise<string> {
  const store = await cookies();
  const id = store.get(SESSION_COOKIE_NAME)?.value;
  if (!id) {
    // Should not happen in normal operation (middleware always runs first),
    // but fail safe rather than crash if it ever does.
    throw new Error(
      "Missing session cookie — middleware did not run for this request."
    );
  }
  ensureSession(id);
  return id;
}
