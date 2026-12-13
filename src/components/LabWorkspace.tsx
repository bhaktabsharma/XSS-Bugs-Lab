"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ExternalLink,
  RotateCcw,
  Lightbulb,
  Flag,
  ChevronDown,
  CheckCircle2,
  Circle,
  RefreshCw,
} from "lucide-react";
import type { LabContent } from "@/lib/labs-data";
import type { RequestLogEntry } from "@/lib/db";

interface Props {
  lab: LabContent;
  initialExploited: boolean;
  initialCompleted: boolean;
  initialHintsUsed: number;
}

export function LabWorkspace({
  lab,
  initialExploited,
  initialCompleted,
  initialHintsUsed,
}: Props) {
  const [exploited, setExploited] = useState(initialExploited);
  const [completed, setCompleted] = useState(initialCompleted);
  const [hintsUsed, setHintsUsed] = useState(initialHintsUsed);
  const [flagInput, setFlagInput] = useState("");
  const [flagResult, setFlagResult] = useState<
    { correct: boolean; reason?: string; xpAwarded?: number } | null
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [requestLog, setRequestLog] = useState<RequestLogEntry | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);

  // Poll lab progress while not yet exploited, so the status flips live the
  // moment the injected script in the target app calls the impact endpoint.
  useEffect(() => {
    if (completed) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/labs/${lab.id}/progress`);
        const data = await res.json();
        setExploited(data.exploited);
        setCompleted(data.completed);
        setHintsUsed(data.hintsUsed);
      } catch {
        /* ignore transient poll failures */
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [lab.id, completed]);

  const refreshRequestLog = useCallback(async () => {
    try {
      const res = await fetch(`/api/labs/${lab.id}/request-log`);
      const data = await res.json();
      setRequestLog(data.entry);
    } catch {
      /* ignore */
    }
  }, [lab.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount/dependency-change
    refreshRequestLog();
  }, [refreshRequestLog, exploited]);

  async function revealNextHint() {
    if (hintsUsed >= 3) return;
    const res = await fetch(`/api/labs/${lab.id}/hint`, { method: "POST" });
    const data = await res.json();
    setHintsUsed(data.hintsUsed);
  }

  async function submitFlag(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFlagResult(null);
    try {
      const res = await fetch(`/api/labs/${lab.id}/flag`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flag: flagInput }),
      });
      const data = await res.json();
      setFlagResult(data);
      if (data.correct) setCompleted(true);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset() {
    await fetch(`/api/labs/${lab.id}/reset`, { method: "POST" });
    setExploited(false);
    setCompleted(false);
    setHintsUsed(0);
    setFlagInput("");
    setFlagResult(null);
    setGaveUp(false);
    setRequestLog(null);
    setIframeKey((k) => k + 1);
  }

  const showSolution = completed || gaveUp;

  return (
    <div className="grid lg:grid-cols-[1fr_420px] gap-6">
      {/* Left: target application */}
      <div className="min-w-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-ink-faint">
            TARGET APPLICATION — {lab.targetPath}
          </span>
          <div className="flex items-center gap-2">
            <a
              href={lab.targetPath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink-primary transition-colors"
            >
              <ExternalLink size={13} />
              Open in new tab
            </a>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-coral transition-colors"
            >
              <RotateCcw size={13} />
              Reset lab
            </button>
          </div>
        </div>
        <div className="rounded-lg border border-hairline overflow-hidden bg-inset">
          <iframe
            key={iframeKey}
            src={lab.targetPath}
            className="w-full h-[520px] bg-white"
            sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
          />
        </div>

        {/* Request / response viewer */}
        <div className="mt-4 rounded-lg border border-hairline bg-panel">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-hairline">
            <span className="text-xs font-mono text-ink-faint">
              LAST REQUEST TO TARGET
            </span>
            <button
              onClick={refreshRequestLog}
              className="text-ink-faint hover:text-ink-primary transition-colors"
              aria-label="Refresh"
            >
              <RefreshCw size={13} />
            </button>
          </div>
          <div className="p-4 font-mono text-[11px] leading-relaxed">
            {requestLog ? (
              <>
                <div className="text-teal">
                  {requestLog.method} {requestLog.url}
                </div>
                {Object.entries(requestLog.requestHeaders).map(([k, v]) => (
                  <div key={k} className="text-ink-muted">
                    {k}: {v}
                  </div>
                ))}
                {requestLog.requestBody && (
                  <div className="mt-1 text-ink-muted">
                    body: {requestLog.requestBody}
                  </div>
                )}
                <div className="mt-2 text-ink-faint">
                  {requestLog.status} — {requestLog.responseNote}
                </div>
              </>
            ) : (
              <span className="text-ink-faint">
                No requests logged yet. Interact with the target application
                above.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: lab info panel */}
      <div className="space-y-4">
        <div className="rounded-lg border border-hairline bg-panel p-5">
          <div className="flex items-center gap-2 mb-3">
            {completed ? (
              <CheckCircle2 size={16} className="text-teal" />
            ) : exploited ? (
              <Circle size={16} className="text-amber" />
            ) : (
              <Circle size={16} className="text-ink-faint" />
            )}
            <span className="text-xs font-mono text-ink-muted">
              {completed
                ? "Completed"
                : exploited
                ? "Exploitation detected — submit your flag"
                : "Not yet exploited"}
            </span>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed mb-3">
            {lab.description}
          </p>
          <div className="text-xs text-ink-primary bg-panel-raised rounded-md px-3 py-2 border border-hairline">
            <span className="text-amber font-medium">Objective: </span>
            {lab.objective}
          </div>
        </div>

        {/* Hints */}
        <div className="rounded-lg border border-hairline bg-panel p-5">
          <div className="flex items-center gap-2 mb-3 text-xs font-mono text-ink-faint uppercase tracking-widest">
            <Lightbulb size={13} />
            Hints ({hintsUsed}/3)
          </div>
          <div className="space-y-2 mb-3">
            {lab.hints.slice(0, hintsUsed).map((h, i) => (
              <div
                key={i}
                className="text-xs text-ink-muted bg-panel-raised rounded-md px-3 py-2 border border-hairline"
              >
                <span className="text-ink-faint">Hint {i + 1}: </span>
                {h}
              </div>
            ))}
          </div>
          {hintsUsed < 3 ? (
            <button
              onClick={revealNextHint}
              className="text-xs text-amber hover:underline"
            >
              Reveal hint {hintsUsed + 1} of 3
            </button>
          ) : !showSolution ? (
            <button
              onClick={() => setGaveUp(true)}
              className="text-xs text-coral hover:underline"
            >
              Show solution & give up
            </button>
          ) : null}
        </div>

        {/* Flag submission */}
        {!completed && (
          <form
            onSubmit={submitFlag}
            className="rounded-lg border border-hairline bg-panel p-5"
          >
            <div className="flex items-center gap-2 mb-3 text-xs font-mono text-ink-faint uppercase tracking-widest">
              <Flag size={13} />
              Submit flag
            </div>
            <input
              type="text"
              value={flagInput}
              onChange={(e) => setFlagInput(e.target.value)}
              placeholder="XSSLAB{...}"
              className="w-full rounded-md bg-inset border border-hairline px-3 py-2 text-sm font-mono text-ink-primary placeholder:text-ink-faint mb-2 focus:outline-none focus:border-amber"
            />
            <button
              type="submit"
              disabled={submitting || !flagInput}
              className="w-full rounded-md bg-amber text-void font-medium text-sm py-2 disabled:opacity-40 hover:brightness-110 transition-all"
            >
              {submitting ? "Checking..." : "Submit"}
            </button>
            {flagResult && !flagResult.correct && (
              <p className="mt-2 text-xs text-coral">{flagResult.reason}</p>
            )}
          </form>
        )}

        {completed && (
          <div className="rounded-lg border border-teal/40 bg-teal/10 p-4 text-sm text-teal">
            Lab completed
            {flagResult?.xpAwarded ? ` — +${flagResult.xpAwarded} XP` : ""}.
          </div>
        )}

        {/* Solution */}
        {showSolution && (
          <Disclosure title="Root cause & remediation" defaultOpen>
            <div className="space-y-3">
              <div>
                <div className="text-[11px] uppercase tracking-widest text-ink-faint mb-1">
                  Root cause
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {lab.rootCause}
                </p>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-widest text-ink-faint mb-1">
                  Remediation
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {lab.remediation}
                </p>
              </div>
            </div>
          </Disclosure>
        )}
      </div>
    </div>
  );
}

function Disclosure({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-lg border border-hairline bg-panel">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-3 text-xs font-mono text-ink-faint uppercase tracking-widest"
      >
        {title}
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}
