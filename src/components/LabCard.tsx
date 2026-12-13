import Link from "next/link";
import { CheckCircle2, Lock, Circle } from "lucide-react";
import type { LabMeta } from "@/lib/labs-data";
import { XP_BY_DIFFICULTY } from "@/lib/labs-data";
import { labHref } from "@/lib/categories";
import { DIFFICULTY_STYLES } from "@/lib/ui";

export function LabCard({
  lab,
  completed,
  exploited,
}: {
  lab: LabMeta;
  completed: boolean;
  exploited: boolean;
}) {
  const style = DIFFICULTY_STYLES[lab.difficulty];

  if (!lab.built) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-hairline bg-panel/50 px-4 py-3 opacity-50">
        <Lock size={14} className="text-ink-faint shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-sm text-ink-muted truncate">{lab.id}</div>
        </div>
        <span className={`text-[10px] font-mono ${style.text}`}>
          {lab.difficulty}
        </span>
      </div>
    );
  }

  return (
    <Link
      href={labHref(lab.category, lab.id)}
      className="flex items-center gap-3 rounded-lg border border-hairline bg-panel hover:bg-panel-raised transition-colors px-4 py-3"
    >
      {completed ? (
        <CheckCircle2 size={16} className="text-teal shrink-0" />
      ) : exploited ? (
        <Circle size={16} className="text-amber shrink-0" />
      ) : (
        <Circle size={16} className="text-ink-faint shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <div className="text-sm text-ink-primary truncate">{lab.title}</div>
        <div className="text-[11px] text-ink-faint truncate">
          {lab.xssType}
        </div>
      </div>
      <div className="flex flex-col items-end gap-0.5 shrink-0">
        <span className={`text-[10px] font-mono ${style.text}`}>
          {lab.difficulty}
        </span>
        <span className="text-[10px] font-mono text-ink-faint">
          {XP_BY_DIFFICULTY[lab.difficulty]} XP
        </span>
      </div>
    </Link>
  );
}
