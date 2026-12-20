const DIFFICULTY = {
  easy: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  medium: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  hard: "bg-rose-500/10 text-rose-400 ring-rose-500/20",
};

export function DifficultyBadge({ difficulty, className = "" }) {
  const key = String(difficulty || "").toLowerCase();
  const style = DIFFICULTY[key] || "bg-white/5 text-ink-2 ring-white/10";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${style} ${className}`}
    >
      {difficulty || "Unknown"}
    </span>
  );
}
