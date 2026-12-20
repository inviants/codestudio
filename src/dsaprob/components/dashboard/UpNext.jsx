import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { DifficultyBadge } from "../../../components/ui/Badge";

// Suggests unsolved problems so the user always has an obvious next step
export default function UpNext({ problems = [], solvedIds = [] }) {
  const solved = new Set(solvedIds);
  const next = problems
    .filter((p) => !solved.has(String(p.id ?? p.slug)))
    .slice(0, 4);

  return (
    <section className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-ink">
          <Sparkles size={16} className="text-brand" /> Up next
        </h2>
        <Link to="/code-studio/problems" className="text-xs font-semibold text-brand hover:underline">
          View all
        </Link>
      </div>

      {next.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-line-strong p-6 text-center text-sm text-ink-3">
          {problems.length ? "You've solved everything. Legend!" : "No problems published yet."}
        </p>
      ) : (
        <ul className="mt-4 space-y-1">
          {next.map((problem) => (
            <li key={problem.slug}>
              <Link
                to={`/code-studio/problems/${problem.slug}`}
                className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-white/[0.05]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{problem.title}</span>
                  <span className="mt-1.5 flex items-center gap-2">
                    <DifficultyBadge difficulty={problem.difficulty} />
                    <span className="truncate text-xs text-ink-3">{problem.topic}</span>
                  </span>
                </span>
                <ArrowRight size={15} className="shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
