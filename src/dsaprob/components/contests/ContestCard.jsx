import { Link } from "react-router-dom";
import { CalendarDays, Clock3, ListChecks, Users, Loader2, Check, ArrowUpRight } from "lucide-react";

import Countdown from "../../../components/ui/Countdown";
import { durationMinutes, formatDuration, formatStart } from "../../services/contestService";

const STATUS_STYLE = {
  live: { label: "Live now", cls: "bg-emerald-400/10 text-emerald-400 ring-emerald-400/25", dot: true },
  upcoming: { label: "Upcoming", cls: "bg-sky-400/10 text-sky-400 ring-sky-400/25" },
  past: { label: "Ended", cls: "bg-white/[0.06] text-ink-3 ring-white/10" },
};

export function StatusBadge({ status }) {
  const { label, cls, dot } = STATUS_STYLE[status];

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${cls}`}>
      {dot && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
      )}
      {label}
    </span>
  );
}

export function RegisterButton({ status, isRegistered, busy, loggedIn, onToggle, size = "md" }) {
  const h = size === "lg" ? "h-12 px-6 text-sm" : "h-10 px-4 text-xs";

  if (status === "past") return null;

  if (!loggedIn) {
    return (
      <Link to="/code-studio/login" className={`inline-flex items-center justify-center rounded-xl border border-line-strong font-semibold text-ink transition hover:bg-white/[0.06] ${h}`}>
        Log in to register
      </Link>
    );
  }

  return (
    <button
      onClick={onToggle}
      disabled={busy}
      aria-pressed={isRegistered}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold transition disabled:opacity-60 ${h} ${
        isRegistered
          ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-400 hover:bg-emerald-400/15"
          : "bg-brand text-white shadow-lg shadow-brand/20 hover:bg-brand-hover"
      }`}
    >
      {busy ? <Loader2 size={15} className="animate-spin" /> : isRegistered ? <Check size={15} /> : null}
      {isRegistered ? "Registered" : "Register"}
    </button>
  );
}

export default function ContestCard({ contest, status, isRegistered, busy, loggedIn, onToggle }) {
  return (
    <article className="card flex flex-col p-5 transition hover:border-line-strong sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <StatusBadge status={status} />
        {status !== "past" && (
          <span className="text-xs text-ink-3">
            {status === "live" ? "Ends in " : "Starts in "}
            <span className="font-semibold text-ink-2">
              <Countdown to={status === "live" ? contest.end_time : contest.start_time} compact />
            </span>
          </span>
        )}
      </div>

      <h3 className="mt-4 text-lg font-bold tracking-tight text-ink">
        <Link to={`/code-studio/contests/${contest.slug}`} className="transition hover:text-brand">
          {contest.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink-3">{contest.description}</p>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-[13px]">
        {[
          [CalendarDays, formatStart(contest.start_time)],
          [Clock3, formatDuration(durationMinutes(contest))],
          [ListChecks, `${contest.problem_slugs.length} problems`],
          [Users, `${contest.participants ?? 0} registered`],
        ].map(([Icon, text]) => (
          <div key={text} className="flex items-center gap-2 text-ink-2">
            <Icon size={15} className="shrink-0 text-ink-3" />
            <dd className="truncate">{text}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <RegisterButton status={status} isRegistered={isRegistered} busy={busy} loggedIn={loggedIn} onToggle={onToggle} />

        <Link
          to={`/code-studio/contests/${contest.slug}`}
          className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-ink-3 transition hover:text-ink"
        >
          {status === "past" ? "View problems" : "Details"} <ArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
}
