import { Flame } from "lucide-react";
import { TraceSignature } from "./TraceSignature";
import { LABS } from "@/lib/labs-data";

const LEVEL_THRESHOLDS = [0, 50, 120, 220, 360, 550, 800, 1150, 1600, 2200];

function levelForXp(xp: number): { level: number; next: number | null } {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  const next = LEVEL_THRESHOLDS[level] ?? null;
  return { level, next };
}

export function TopBar({ xp, completedCount }: { xp: number; completedCount: number }) {
  const { level, next } = levelForXp(xp);
  const total = LABS.length;

  return (
    <header className="h-14 shrink-0 border-b border-hairline bg-panel flex items-center justify-between px-6">
      <div className="hidden md:block w-64">
        <TraceSignature compact />
      </div>

      <div className="flex items-center gap-6 ml-auto">
        <div className="text-xs font-mono text-ink-muted">
          <span className="text-ink-primary">{completedCount}</span>
          <span className="text-ink-faint">/{total} labs</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-mono text-amber">
          <Flame size={13} />
          {xp} XP
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-ink-faint uppercase tracking-widest">
            Level
          </span>
          <span className="h-6 min-w-6 px-1.5 rounded bg-panel-raised border border-hairline flex items-center justify-center text-xs font-mono text-ink-primary">
            {level}
          </span>
        </div>
        {next !== null && (
          <span className="hidden lg:inline text-[10px] font-mono text-ink-faint">
            {next - xp} XP to next level
          </span>
        )}
      </div>
    </header>
  );
}
