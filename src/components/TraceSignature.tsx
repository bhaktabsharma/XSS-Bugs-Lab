export function TraceSignature({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-center gap-3 font-mono ${
        compact ? "text-[10px]" : "text-xs"
      }`}
      aria-hidden="true"
    >
      <span className="text-teal tracking-widest">SOURCE</span>
      <span className="relative h-px flex-1 bg-hairline overflow-hidden min-w-16">
        <span className="absolute top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-amber shadow-[0_0_6px_var(--signal-amber)] trace-dot" />
      </span>
      <span className="text-coral tracking-widest">SINK</span>
    </div>
  );
}
