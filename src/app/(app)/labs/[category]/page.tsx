import { notFound } from "next/navigation";
import { SLUG_TO_CATEGORY, CATEGORY_BLURB } from "@/lib/categories";
import { labsByCategory } from "@/lib/labs-data";
import { getSessionId } from "@/lib/session";
import { getAllProgress } from "@/lib/db";
import { LabCard } from "@/components/LabCard";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = SLUG_TO_CATEGORY[slug];
  if (!category) notFound();

  const labs = labsByCategory(category);
  const sessionId = await getSessionId();
  const progress = getAllProgress(sessionId);
  const progressByLab = new Map(progress.map((p) => [p.lab_id, p]));

  const completed = labs.filter((l) => progressByLab.get(l.id)?.completed).length;

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-ink-primary mb-2">
          {category}
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed mb-3">
          {CATEGORY_BLURB[category]}
        </p>
        <div className="text-xs font-mono text-ink-faint">
          {completed}/{labs.length} completed
        </div>
      </div>

      <div className="space-y-2">
        {labs.map((lab) => (
          <LabCard
            key={lab.id}
            lab={lab}
            completed={!!progressByLab.get(lab.id)?.completed}
            exploited={!!progressByLab.get(lab.id)?.exploited}
          />
        ))}
      </div>
    </div>
  );
}
