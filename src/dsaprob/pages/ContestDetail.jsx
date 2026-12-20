import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Clock3, Lock, ArrowUpRight, ScrollText, AlertCircle, CheckCircle2, Trophy } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useContests } from "../hooks/useContests";
import { useProblems } from "../hooks/useProblems";
import { useNow } from "../hooks/useNow";
import { useStandings } from "../hooks/useStandings";
import Standings from "../components/contests/Standings";
import { durationMinutes, formatDuration, getStatus, formatStart } from "../services/contestService";
import Countdown from "../../components/ui/Countdown";
import { DifficultyBadge } from "../../components/ui/Badge";
import { StatusBadge, RegisterButton } from "../components/contests/ContestCard";

import { pointsFor } from "../services/contestScoring";

export default function ContestDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { contests, registered, loading, error, busyId, toggleRegistration } = useContests();
  const { problems } = useProblems();
  const now = useNow(1000);

  const contest = contests.find((c) => c.slug === slug);
  const [tab, setTab] = useState("problems");

  const status = contest ? getStatus(contest, now) : "upcoming";
  const { standings, loading: standingsLoading, error: standingsError } = useStandings(
    contest,
    problems,
    { enabled: !!contest && status !== "upcoming", live: status === "live" }
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8" role="status">
        <div className="skeleton h-5 w-32" />
        <div className="skeleton h-48" />
        <div className="skeleton h-64" />
      </div>
    );
  }

  if (error || !contest) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <AlertCircle size={26} />
        </span>
        <h1 className="mt-5 text-xl font-bold text-ink">Contest not found</h1>
        <p className="mt-2 max-w-md text-sm text-ink-3">{error || "This contest doesn't exist or has been removed."}</p>
        <Link to="/code-studio/contests" className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover">
          <ArrowLeft size={16} /> All contests
        </Link>
      </div>
    );
  }

  const isRegistered = registered.has(String(contest.id));
  const problemList = contest.problem_slugs.map((s) => problems.find((p) => p.slug === s) || { slug: s, title: s });

  // Problems are hidden until the contest starts (past contests are open for practice)
  const unlocked = status !== "upcoming";

  const me = user ? standings.find((row) => row.userId === String(user.id)) : null;
  const mySolved = (slug) => !!me?.problems[slug]?.solved;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link to="/code-studio/contests" className="mb-6 inline-flex items-center gap-2 text-sm text-ink-3 transition hover:text-ink">
        <ArrowLeft size={16} /> All contests
      </Link>

      <section className="card relative mb-6 overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_100%_at_100%_0%,rgba(240,68,11,0.15),transparent_70%)]" />
        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <StatusBadge status={status} />
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">{contest.title}</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-ink-3">{contest.description}</p>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2">
              <span className="flex items-center gap-2"><CalendarDays size={15} className="text-ink-3" />{formatStart(contest.start_time)}</span>
              <span className="flex items-center gap-2"><Clock3 size={15} className="text-ink-3" />{formatDuration(durationMinutes(contest))}</span>
            </div>

            {me && (
              <div className="mt-5 inline-flex items-center gap-3 rounded-xl border border-brand/30 bg-brand-soft px-4 py-2.5 text-sm">
                <Trophy size={16} className="text-brand" />
                <span className="font-semibold text-ink">Rank #{me.rank}</span>
                <span className="text-ink-2">{me.points} pts · {me.solved} solved</span>
              </div>
            )}

            <div className="mt-6">
              <RegisterButton
                size="lg"
                status={status}
                isRegistered={isRegistered}
                busy={busyId === String(contest.id)}
                loggedIn={!!user}
                onToggle={() => toggleRegistration(contest)}
              />
            </div>
          </div>

          {status !== "past" && (
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-3">
                {status === "live" ? "Ends in" : "Starts in"}
              </p>
              <Countdown to={status === "live" ? contest.end_time : contest.start_time} />
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card overflow-hidden">
          <div className="flex items-center gap-1 border-b border-line px-3" role="tablist">
            {[
              { id: "problems", label: "Problems", count: contest.problem_slugs.length },
              { id: "standings", label: "Standings", count: unlocked ? standings.length : null },
            ].map(({ id, label, count }) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-2 border-b-2 px-3 py-3.5 text-[13px] font-semibold transition ${
                  tab === id ? "border-brand text-ink" : "border-transparent text-ink-3 hover:text-ink"
                }`}
              >
                {label}
                {count != null && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-ink-2">{count}</span>}
              </button>
            ))}
          </div>

          {!unlocked ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-ink-3"><Lock size={22} /></span>
              <p className="mt-4 font-semibold text-ink">
                {tab === "standings" ? "Standings appear when the contest starts" : "Problems unlock when the contest starts"}
              </p>
              <p className="mt-1.5 text-sm text-ink-3">{isRegistered ? "You're registered. See you there!" : "Register to be ready on time."}</p>
            </div>
          ) : tab === "standings" ? (
            <Standings
              contest={contest}
              standings={standings}
              loading={standingsLoading}
              error={standingsError}
              currentUserId={user?.id}
              live={status === "live"}
            />
          ) : (
            <ol className="divide-y divide-line">
              {problemList.map((problem, i) => (
                <li key={problem.slug}>
                  <Link to={`/code-studio/problems/${problem.slug}`} className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.03]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-xs font-bold text-ink-2">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink transition group-hover:text-brand">{problem.title}</span>
                      {problem.topic && <span className="block truncate text-xs text-ink-3">{problem.topic}</span>}
                    </span>
                    {problem.difficulty && (
                      <>
                        <span className="hidden text-xs font-semibold text-ink-3 sm:block">
                          {pointsFor(problem)} pts
                        </span>
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </>
                    )}
                    {mySolved(problem.slug) ? (
                      <CheckCircle2 size={17} className="shrink-0 text-success" aria-label="Solved" />
                    ) : (
                      <ArrowUpRight size={15} className="shrink-0 text-ink-3 transition group-hover:text-brand" />
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        <aside className="card h-fit p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
            <ScrollText size={16} className="text-brand" /> Rules
          </h2>
          <p className="text-sm leading-6 text-ink-3">
            {contest.rules || "Solve as many problems as you can before time runs out."}
          </p>
        </aside>
      </div>
    </div>
  );
}
