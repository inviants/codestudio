export default function PageHeader({ eyebrow, title, highlight, description, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">
            {eyebrow}
          </p>
        )}

        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {title}
          {highlight && <span className="text-brand"> {highlight}</span>}
        </h1>

        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-3 sm:text-[15px]">
            {description}
          </p>
        )}
      </div>

      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </div>
  );
}
