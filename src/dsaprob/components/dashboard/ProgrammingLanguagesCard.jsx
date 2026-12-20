import { Link } from "react-router-dom";
import { Code2, ArrowUpRight } from "lucide-react";

const LANGUAGES = [
  { name: "Java", color: "#f0440b", live: true },
  { name: "Python", color: "#3776ab" },
  { name: "C", color: "#659ad2" },
  { name: "C++", color: "#00599c" },
  { name: "JavaScript", color: "#e5b800" },
];

export default function ProgrammingLanguagesCard() {
  return (
    <section className="card p-6 transition hover:border-line-strong sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">Learn &amp; explore</p>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            Programming <span className="text-brand">languages</span>
          </h2>
          <p className="mt-2 text-sm leading-6 text-ink-3">Lectures, notes and quizzes to build a strong foundation.</p>
        </div>
        <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand sm:flex">
          <Code2 size={20} />
        </span>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {LANGUAGES.map(({ name, color, live }) => (
          <span
            key={name}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-ink-2"
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
            {name}
            {!live && <span className="text-[10px] text-ink-3">· soon</span>}
          </span>
        ))}
      </div>

      <Link
        to="/code-studio/programming-languages"
        className="group mt-7 inline-flex h-11 items-center gap-2 rounded-xl border border-line-strong px-5 text-sm font-semibold text-ink transition hover:bg-white/[0.05]"
      >
        Explore languages
        <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}
