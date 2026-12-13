import { logVulnPageVisit } from "@/lib/log-request";
import { Fw2Client } from "@/components/Fw2Client";

export default async function Fw2Page() {
  await logVulnPageVisit(
    "FW2",
    "Static shell served — the note is written directly to the DOM via a ref, entirely client-side"
  );
  return <Fw2Client />;
}
