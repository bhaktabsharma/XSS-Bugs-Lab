"use server";

import { redirect } from "next/navigation";
import { addStoredItem } from "@/lib/db";
import { getSessionId } from "@/lib/session";

export async function postFw1Comment(formData: FormData) {
  const sessionId = await getSessionId();
  const comment = String(formData.get("comment") ?? "");
  // VULNERABLE: stored with no sanitization at all. The vulnerability is in
  // how this is later rendered (dangerouslySetInnerHTML), not here — but
  // nothing here provides a safety net either.
  if (comment.trim()) addStoredItem(sessionId, "FW1", "comments", comment);
  redirect("/vuln/fw1");
}
