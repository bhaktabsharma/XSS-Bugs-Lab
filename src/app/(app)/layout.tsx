import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { getSessionId } from "@/lib/session";
import { getAllProgress, getSessionXp } from "@/lib/db";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessionId = await getSessionId();
  const progress = getAllProgress(sessionId);
  const xp = getSessionXp(sessionId);
  const completedCount = progress.filter((p) => p.completed).length;

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <Sidebar progress={progress} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar xp={xp} completedCount={completedCount} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
