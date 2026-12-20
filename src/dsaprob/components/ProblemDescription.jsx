import { BookOpen, FileText, Lightbulb, Beaker } from "lucide-react";
import { DifficultyBadge } from "../../components/ui/Badge";

function Block({ title, icon: Icon, children }) {
  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-ink-2">
        <Icon size={15} className="text-brand" />
        {title}
      </h2>
      {children}
    </section>
  );
}

function ProblemDescription({ problem }) {
  if (!problem) {
    return (
      <div className="m-6 rounded-xl border border-line bg-surface-2 p-8 text-center">
        <BookOpen size={30} className="mx-auto text-ink-3" />
        <p className="mt-3 text-sm text-ink-3">Problem details are not available.</p>
      </div>
    );
  }

  const sections = [
    { title: "Input format", content: problem.inputFormat, icon: FileText },
    { title: "Output format", content: problem.outputFormat, icon: FileText },
    { title: "Constraints", content: problem.constraints, icon: Lightbulb },
  ];

  const tags = String(problem.tags || "").split(",").map((t) => t.trim()).filter(Boolean);

  return (
    <div className="space-y-8 p-5 sm:p-7">
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={problem.difficulty} />
          <span className="text-xs text-ink-3">{problem.topic}</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-ink">{problem.title}</h1>

        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span key={tag} className="rounded-md bg-white/[0.06] px-2 py-1 text-[11px] font-medium text-ink-3">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <Block title="Problem" icon={BookOpen}>
        <div className="whitespace-pre-wrap text-[15px] leading-7 text-ink-2">{problem.description}</div>
      </Block>

      {sections.map(({ title, content, icon }) =>
        content ? (
          <Block key={title} title={title} icon={icon}>
            <div className="whitespace-pre-wrap rounded-xl border border-line bg-surface-2 p-4 font-mono text-[13px] leading-6 text-ink-2">
              {content}
            </div>
          </Block>
        ) : null
      )}

      {(problem.sampleInput || problem.sampleOutput) && (
        <Block title="Sample test case" icon={Beaker}>
          <div className="space-y-4 rounded-xl border border-line bg-surface-2 p-4">
            {[
              ["Input", problem.sampleInput],
              ["Output", problem.sampleOutput],
            ].map(([label, value]) =>
              value ? (
                <div key={label}>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-ink-3">{label}</p>
                  <pre className="whitespace-pre-wrap rounded-lg bg-canvas p-3 font-mono text-[13px] text-ink">{value}</pre>
                </div>
              ) : null
            )}

            {problem.sampleExplanation && (
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-ink-3">Explanation</p>
                <p className="whitespace-pre-wrap text-sm leading-6 text-ink-2">{problem.sampleExplanation}</p>
              </div>
            )}
          </div>
        </Block>
      )}
    </div>
  );
}

export default ProblemDescription;
