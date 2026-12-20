import { Link } from "react-router-dom";
import { Code2, ArrowUpRight } from "lucide-react";

const ROWS = [
  { key: "easy", label: "Easy", bar: "bg-emerald-400" },
  { key: "medium", label: "Medium", bar: "bg-amber-400" },
  { key: "hard", label: "Hard", bar: "bg-rose-400" },
];

// Per-difficulty progress (solved / total)
export default function ContinueLearning({ stats }) {
  return (
    <section className="card flex flex-col p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">Practice &amp; improve</p>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            Data Structures <span className="text-brand">&amp;</span> Algorithms
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-3">Explore coding challenges and sharpen your problem-solving skills.</p>
        </div>
        <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand sm:flex">
          <Code2 size={20} />
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {ROWS.map(({ key, label, bar }) => {
          const total = stats[key] ?? 0;
          const solved = stats.solvedBy?.[key] ?? 0;
          const pct = total ? Math.round((solved / total) * 100) : 0;

          return (
            <div key={key}>
              <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
                <span className="font-medium text-ink-2">{label}</span>
                <span className="tabular-nums text-ink-3">
                  <span className="font-semibold text-ink">{solved}</span> / {total}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                <div className={`h-full rounded-full ${bar} transition-all duration-700`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <Link
        to="/code-studio/problems"
        className="group mt-7 inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
      >
        Browse all problems
        <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}
