import { Layers3 } from "lucide-react";

const ROWS = [
  { key: "easy", label: "Easy", color: "#34d399" },
  { key: "medium", label: "Medium", color: "#fbbf24" },
  { key: "hard", label: "Hard", color: "#fb7185" },
];

// Donut chart of solved problems by difficulty
export default function ProblemLibrary({ stats, loading = false }) {
  const counts = stats.solvedBy || { easy: 0, medium: 0, hard: 0 };
  const total = counts.easy + counts.medium + counts.hard;

  let acc = 0;
  const segments = ROWS.map(({ key, color }) => {
    const start = acc;
    acc += total ? (counts[key] / total) * 360 : 0;
    return `${color} ${start}deg ${acc}deg`;
  });

  const ring = total
    ? `conic-gradient(from -90deg, ${segments.join(", ")})`
    : "rgba(255,255,255,0.08)";

  return (
    <section className="card p-6">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <h2 className="text-base font-bold tracking-tight text-ink">DSA overview</h2>
        <Layers3 size={19} strokeWidth={1.8} className="text-ink-3" />
      </div>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
        <div
          className="relative flex h-[116px] w-[116px] shrink-0 items-center justify-center"
          role="img"
          aria-label={`${total} problems solved`}
        >
          <div
            className="absolute inset-0 rounded-full transition-all duration-700"
            style={{
              background: ring,
              mask: "radial-gradient(farthest-side, transparent 80%, black 82%)",
              WebkitMask: "radial-gradient(farthest-side, transparent 80%, black 82%)",
            }}
          />
          <div className="text-center">
            {loading ? (
              <div className="skeleton mx-auto h-7 w-10" />
            ) : (
              <span className="block text-3xl font-bold leading-none tabular-nums text-ink">{total}</span>
            )}
            <span className="mt-1 block text-xs font-medium text-ink-3">Solved</span>
          </div>
        </div>

        <ul className="w-full min-w-0 flex-1 divide-y divide-line">
          {ROWS.map(({ key, label, color }) => (
            <li key={key} className="flex items-center justify-between py-2.5">
              <span className="flex items-center gap-2.5 text-sm font-medium text-ink-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                {label}
              </span>
              <span className="text-sm font-bold tabular-nums text-ink">{loading ? "—" : counts[key]}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
