import { Link } from "react-router-dom";
import { Play, ArrowUpRight, Terminal, BookOpen, Trophy, CalendarDays } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";

const quickLinks = [
  { title: "Programming languages", path: "/code-studio/programming-languages", icon: Terminal },
  { title: "Practice problems", path: "/code-studio/problems", icon: BookOpen },
  { title: "Leaderboard", path: "/code-studio/leaderboard", icon: Trophy },
];

const festivals = {
  "01-01": "Happy New Year",
  "01-26": "Happy Republic Day",
  "08-15": "Happy Independence Day",
  "10-02": "Happy Gandhi Jayanti",
  "12-25": "Merry Christmas",
};

export default function WelcomeSection({ solved = 0, total = 0 }) {
  const { user, profile } = useAuth();

  const firstName = (
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Developer"
  )
    .trim()
    .split(/\s+/)[0];

  // Uses the visitor's own clock, so the greeting is right in any timezone
  const now = new Date();
  const hour = now.getHours();

  const greeting =
    hour < 5 ? "Working late" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : hour < 21 ? "Good evening" : "Good night";

  const key = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const festival = festivals[key];

  const date = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);

  return (
    <section className="card relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_100%_0%,rgba(240,68,11,0.16),transparent_70%)]"
      />

      <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-ink-2">
            <CalendarDays size={12} className="text-brand" />
            {date}
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {festival || greeting}, <span className="text-brand">{firstName}</span>
          </h1>

          <p className="mt-3 max-w-lg text-[15px] leading-7 text-ink-3">
            {total > 0 ? (
              <>
                You've solved <span className="font-semibold text-ink">{solved}</span> of{" "}
                <span className="font-semibold text-ink">{total}</span> problems. Keep the momentum going.
              </>
            ) : (
              "Keep learning, keep coding, and make every line count."
            )}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/code-studio/problems"
              className="group inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover"
            >
              <Play size={14} fill="currentColor" />
              {solved > 0 ? "Continue practising" : "Start practising"}
              <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/code-studio/submissions"
              className="inline-flex h-11 items-center rounded-xl border border-line-strong px-5 text-sm font-semibold text-ink transition hover:bg-white/[0.05]"
            >
              View submissions
            </Link>
          </div>
        </div>

        <nav aria-label="Quick links" className="grid gap-2 sm:grid-cols-3 lg:w-64 lg:grid-cols-1">
          {quickLinks.map(({ title, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="group flex items-center gap-3 rounded-xl border border-line bg-white/[0.02] px-3.5 py-3 transition hover:border-line-strong hover:bg-white/[0.05]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Icon size={16} />
              </span>
              <span className="flex-1 text-[13px] font-medium text-ink-2 transition group-hover:text-ink">{title}</span>
              <ArrowUpRight size={14} className="text-ink-3 transition group-hover:text-brand" />
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
