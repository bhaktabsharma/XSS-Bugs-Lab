import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { SLUG_TO_CATEGORY, categoryHref } from "@/lib/categories";
import { getLabContent } from "@/lib/labs-data";
import { XP_BY_DIFFICULTY } from "@/lib/labs-data";
import { getSessionId } from "@/lib/session";
import { getProgress } from "@/lib/db";
import { DIFFICULTY_STYLES } from "@/lib/ui";
import { LabWorkspace } from "@/components/LabWorkspace";

export default async function LabPage({
  params,
}: {
  params: Promise<{ category: string; labId: string }>;
}) {
  const { category: slug, labId } = await params;
  const category = SLUG_TO_CATEGORY[slug];
  if (!category) notFound();

  const lab = getLabContent(labId);
  if (!lab || lab.category !== category) notFound();

  const sessionId = await getSessionId();
  const progress = getProgress(sessionId, labId);
  const style = DIFFICULTY_STYLES[lab.difficulty];

  return (
    <div className="max-w-6xl mx-auto px-8 py-8">
      <Link
        href={categoryHref(category)}
        className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink-primary transition-colors mb-4"
      >
        <ChevronLeft size={14} />
        {category}
      </Link>

      <div className="flex items-start justify-between mb-6 flex-wrap gap-2">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary mb-1">
            {lab.id} — {lab.title}
          </h1>
          <div className="text-xs font-mono text-ink-faint">
            {lab.xssType}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-mono ${style.text}`}>
            {lab.difficulty}
          </span>
          <span className="text-xs font-mono text-ink-faint">
            · {XP_BY_DIFFICULTY[lab.difficulty]} XP
          </span>
        </div>
      </div>

      <LabWorkspace
        lab={lab}
        initialExploited={!!progress?.exploited}
        initialCompleted={!!progress?.completed}
        initialHintsUsed={progress?.hints_used ?? 0}
      />
    </div>
  );
}
