import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, RefreshCw, Swords } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useContests } from "../hooks/useContests";
import { useNow } from "../hooks/useNow";
import { getStatus, formatStart } from "../services/contestService";
import PageHeader from "../../components/ui/PageHeader";
import Countdown from "../../components/ui/Countdown";
import ContestCard, { StatusBadge, RegisterButton } from "../components/contests/ContestCard";

const TABS = [
  { id: "live", label: "Live" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

export default function Contests() {
  const { user } = useAuth();
  const { contests, registered, loading, error, busyId, reload, toggleRegistration } = useContests();
  const now = useNow(15000); // refresh statuses every 15s
  const [tab, setTab] = useState(null);

  const withStatus = contests.map((contest) => ({ contest, status: getStatus(contest, now) }));
  const byStatus = (s) => withStatus.filter((x) => x.status === s);

  const counts = {
    live: byStatus("live").length,
    upcoming: byStatus("upcoming").length,
    past: byStatus("past").length,
  };

  // Default tab: live if any, else upcoming, else past (until the user picks one)
  const activeTab = tab || (counts.live ? "live" : counts.upcoming ? "upcoming" : "past");

  const visible = byStatus(activeTab).sort((a, b) => {
    const t = (x) => new Date(x.contest.start_time).getTime();
    return activeTab === "past" ? t(b) - t(a) : t(a) - t(b);
  });

  // Featured: the live contest, otherwise the next one to start
  const featured =
    byStatus("live")[0] ||
    byStatus("upcoming").sort((a, b) => new Date(a.contest.start_time) - new Date(b.contest.start_time))[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <PageHeader
        eyebrow="Compete"
        title="Coding"
        highlight="contests"
        description="Race the clock, climb the rankings and test yourself against the community."
        actions={
          <button
            onClick={reload}
            disabled={loading}
            aria-label="Refresh contests"
            className="flex h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-sm font-medium text-ink transition hover:bg-surface-2"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        }
      />

      {loading ? (
        <div className="space-y-6" role="status" aria-label="Loading contests">
          <div className="skeleton h-56" />
          <div className="grid gap-5 md:grid-cols-2">
            {[0, 1].map((i) => <div key={i} className="skeleton h-64" />)}
          </div>
        </div>
      ) : error ? (
        <div className="card px-6 py-16 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
            <AlertCircle size={22} />
          </span>
          <p className="mt-4 font-semibold text-ink">Contests aren't available yet</p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-3">{error}</p>
          <button onClick={reload} className="mt-5 inline-flex h-10 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover">
            Try again
          </button>
        </div>
      ) : contests.length === 0 ? (
        <div className="card px-6 py-20 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <Swords size={26} />
          </span>
          <h2 className="mt-5 text-lg font-bold text-ink">No contests yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-3">
            New contests will appear here as soon as they're scheduled. Keep practising in the meantime.
          </p>
          <Link to="/code-studio/problems" className="mt-6 inline-flex h-10 items-center rounded-xl border border-line-strong px-5 text-sm font-semibold text-ink transition hover:bg-white/[0.05]">
            Practice problems
          </Link>
        </div>
      ) : (
        <>
          {/* FEATURED */}
          {featured && (
            <section className="card relative mb-8 overflow-hidden">
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_100%_at_100%_0%,rgba(240,68,11,0.18),transparent_70%)]" />
              <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <StatusBadge status={featured.status} />
                    <span className="text-xs text-ink-3">{formatStart(featured.contest.start_time)}</span>
                  </div>

                  <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    {featured.contest.title}
                  </h2>
                  <p className="mt-3 max-w-xl text-[15px] leading-7 text-ink-3">{featured.contest.description}</p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {featured.status === "live" && (
                      <Link
                        to={`/code-studio/contests/${featured.contest.slug}`}
                        className="inline-flex h-12 items-center rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover"
                      >
                        Enter contest
                      </Link>
                    )}
                    <RegisterButton
                      size="lg"
                      status={featured.status}
                      isRegistered={registered.has(String(featured.contest.id))}
                      busy={busyId === String(featured.contest.id)}
                      loggedIn={!!user}
                      onToggle={() => toggleRegistration(featured.contest)}
                    />
                    <Link to={`/code-studio/contests/${featured.contest.slug}`} className="text-sm font-semibold text-ink-3 transition hover:text-ink">
                      View details
                    </Link>
                  </div>
                </div>

                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-3">
                    {featured.status === "live" ? "Ends in" : "Starts in"}
                  </p>
                  <Countdown
                    to={featured.status === "live" ? featured.contest.end_time : featured.contest.start_time}
                    label={featured.status === "live" ? "Time until the contest ends" : "Time until the contest starts"}
                  />
                </div>
              </div>
            </section>
          )}

          {/* TABS */}
          <div className="mb-5 flex gap-1 border-b border-line" role="tablist">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setTab(id)}
                className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                  activeTab === id ? "border-brand text-ink" : "border-transparent text-ink-3 hover:text-ink"
                }`}
              >
                {label}
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-ink-2">{counts[id]}</span>
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="card px-6 py-14 text-center text-sm text-ink-3">
              No {activeTab === "past" ? "past" : activeTab} contests right now.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {visible.map(({ contest, status }) => (
                <ContestCard
                  key={contest.id}
                  contest={contest}
                  status={status}
                  loggedIn={!!user}
                  isRegistered={registered.has(String(contest.id))}
                  busy={busyId === String(contest.id)}
                  onToggle={() => toggleRegistration(contest)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
