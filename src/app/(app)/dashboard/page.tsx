import Link from "next/link";
import {
  CATEGORY_ORDER,
  LABS,
  XP_BY_DIFFICULTY,
  type Difficulty,
} from "@/lib/labs-data";
import { categoryHref, CATEGORY_BLURB } from "@/lib/categories";
import { getSessionId } from "@/lib/session";
import { getAllProgress, getSessionXp } from "@/lib/db";
import { DIFFICULTY_STYLES } from "@/lib/ui";
import { TraceSignature } from "@/components/TraceSignature";

const DIFFICULTIES: Difficulty[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
  "Pro",
];

export default async function DashboardPage() {
  const sessionId = await getSessionId();
  const progress = getAllProgress(sessionId);
  const xp = getSessionXp(sessionId);

  const completedIds = new Set(
    progress.filter((p) => p.completed).map((p) => p.lab_id)
  );
  const totalHints = progress.reduce((sum, p) => sum + p.hints_used, 0);
  const noHintCompletions = progress.filter(
    (p) => p.completed && p.hints_used === 0
  ).length;

  const totalLabs = LABS.length;
  const completedCount = completedIds.size;
  const remaining = totalLabs - completedCount;

  return (
    <div className="max-w-6xl mx-auto px-8 py-10">
      <div className="mb-10">
        <div className="text-[11px] font-mono uppercase tracking-widest text-ink-faint mb-2">
          Dashboard
        </div>
        <h1 className="text-2xl font-semibold text-ink-primary mb-3">
          XSS Practice Lab
        </h1>
        <div className="max-w-md">
          <TraceSignature />
        </div>
      </div>

      {/* Overall progress */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        <StatCard label="Total labs" value={totalLabs} />
        <StatCard label="Completed" value={completedCount} accent="teal" />
        <StatCard label="Remaining" value={remaining} />
        <StatCard label="Total XP" value={xp} accent="amber" />
        <StatCard label="Hints used" value={totalHints} />
        <StatCard
          label="Solved without hints"
          value={noHintCompletions}
          accent="teal"
        />
      </div>

      {/* Difficulty progress */}
      <section className="mb-10">
        <h2 className="text-xs font-mono uppercase tracking-widest text-ink-faint mb-3">
          Difficulty progress
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {DIFFICULTIES.map((d) => {
            const labs = LABS.filter((l) => l.difficulty === d);
            const done = labs.filter((l) => completedIds.has(l.id)).length;
            const pct = labs.length ? Math.round((done / labs.length) * 100) : 0;
            const style = DIFFICULTY_STYLES[d];
            return (
              <div
                key={d}
                className="rounded-lg border border-hairline bg-panel p-4"
              >
                <div className={`text-xs font-medium mb-2 ${style.text}`}>
                  {d}
                </div>
                <div className="text-lg font-mono text-ink-primary mb-2">
                  {done}
                  <span className="text-ink-faint text-sm">
                    /{labs.length}
                  </span>
                </div>
                <div className="h-1 rounded-full bg-panel-raised overflow-hidden">
                  <div
                    className={`h-full rounded-full ${style.dot}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category progress */}
      <section>
        <h2 className="text-xs font-mono uppercase tracking-widest text-ink-faint mb-3">
          Categories
        </h2>
        <div className="grid md:grid-cols-2 gap-3">
          {CATEGORY_ORDER.map((category, i) => {
            const labs = LABS.filter((l) => l.category === category);
            const built = labs.filter((l) => l.built);
            const done = labs.filter((l) => completedIds.has(l.id)).length;
            const pct = labs.length ? Math.round((done / labs.length) * 100) : 0;
            const totalXp = labs.reduce(
              (s, l) => s + XP_BY_DIFFICULTY[l.difficulty],
              0
            );

            return (
              <Link
                key={category}
                href={categoryHref(category)}
                className="group rounded-lg border border-hairline bg-panel hover:bg-panel-raised transition-colors p-5"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-ink-faint">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-sm font-medium text-ink-primary group-hover:text-amber transition-colors">
                      {category}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-ink-faint shrink-0">
                    {done}/{labs.length}
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed mb-3">
                  {CATEGORY_BLURB[category]}
                </p>
                <div className="h-1 rounded-full bg-panel-raised overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full bg-teal"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-ink-faint">
                  <span>{totalXp} XP available</span>
                  {built.length === 0 && (
                    <span className="text-ink-faint italic">coming soon</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "amber" | "teal";
}) {
  const color =
    accent === "amber"
      ? "text-amber"
      : accent === "teal"
      ? "text-teal"
      : "text-ink-primary";
  return (
    <div className="rounded-lg border border-hairline bg-panel p-4">
      <div className="text-[10px] font-mono uppercase tracking-widest text-ink-faint mb-1.5">
        {label}
      </div>
      <div className={`text-xl font-mono ${color}`}>{value}</div>
    </div>
  );
}
