"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Crosshair,
  Database,
  Layers,
  GitBranch,
  Filter,
  Component,
  ShieldAlert,
  Bomb,
  Skull,
} from "lucide-react";
import { CATEGORY_ORDER, LABS, type Category } from "@/lib/labs-data";
import { categoryHref, SLUG_TO_CATEGORY } from "@/lib/categories";
import type { ProgressRow } from "@/lib/db";

const CATEGORY_ICONS: Record<Category, React.ComponentType<{ size?: number; className?: string }>> = {
  "Reflected XSS": Crosshair,
  "Stored XSS": Database,
  "XSS Contexts": Layers,
  "DOM XSS": GitBranch,
  "Filtering & Sanitization": Filter,
  "Modern Framework XSS": Component,
  "CSP & Trusted Types": ShieldAlert,
  "DOM Clobbering & Prototype Pollution": Bomb,
  "Black-Box / Real-World": Skull,
};

export function Sidebar({ progress }: { progress: ProgressRow[] }) {
  const pathname = usePathname();
  const slug = pathname.split("/")[2]; // /labs/{slug}/...
  const activeCategory: Category | undefined = slug
    ? SLUG_TO_CATEGORY[slug]
    : undefined;

  const completedIds = new Set(
    progress.filter((p) => p.completed).map((p) => p.lab_id)
  );

  return (
    <aside className="w-64 shrink-0 border-r border-hairline bg-panel flex flex-col h-full">
      <div className="px-5 py-5 border-b border-hairline">
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <span className="font-mono text-sm text-amber tracking-wider">
            XSS<span className="text-ink-faint">_</span>LAB
          </span>
        </Link>
        <p className="mt-1 text-[11px] text-ink-faint leading-snug">
          Cross-Site Scripting Practice Academy
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-ink-muted hover:text-ink-primary hover:bg-panel-raised transition-colors mb-2"
        >
          <LayoutDashboard size={15} />
          Dashboard
        </Link>

        <div className="mt-2 mb-1 px-3 text-[10px] uppercase tracking-widest text-ink-faint">
          Categories
        </div>

        <ul className="space-y-0.5">
          {CATEGORY_ORDER.map((category, i) => {
            const Icon = CATEGORY_ICONS[category];
            const labs = LABS.filter((l) => l.category === category);
            const builtLabs = labs.filter((l) => l.built);
            const completed = labs.filter((l) => completedIds.has(l.id)).length;
            const isActive = category === activeCategory;

            return (
              <li key={category}>
                <Link
                  href={categoryHref(category)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                    isActive
                      ? "bg-panel-raised text-ink-primary"
                      : "text-ink-muted hover:text-ink-primary hover:bg-panel-raised"
                  }`}
                >
                  <span className="font-mono text-[10px] text-ink-faint w-4 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon size={15} className="shrink-0" />
                  <span className="flex-1 truncate">{category}</span>
                  <span className="text-[10px] font-mono text-ink-faint shrink-0">
                    {completed}/{labs.length}
                  </span>
                </Link>
                {builtLabs.length === 0 && (
                  <div className="pl-11 pr-3 text-[10px] text-ink-faint italic pb-1">
                    coming soon
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
