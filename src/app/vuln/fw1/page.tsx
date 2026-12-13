import { getStoredItems } from "@/lib/db";
import { getSessionId } from "@/lib/session";
import { logVulnPageVisit } from "@/lib/log-request";
import { Fw1Client } from "@/components/Fw1Client";

export default async function Fw1Page() {
  const sessionId = await getSessionId();
  const comments = getStoredItems(sessionId, "FW1", "comments");
  await logVulnPageVisit("FW1", `Rendered ${comments.length} comment(s) via dangerouslySetInnerHTML`);
  return <Fw1Client comments={comments} />;
}
