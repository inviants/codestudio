import { Bookmark, CheckCircle2, Target, Trophy } from "lucide-react";

const CARDS = [
  { key: "solved", label: "Problems solved", icon: CheckCircle2, tone: "text-emerald-400 bg-emerald-400/10" },
  { key: "points", label: "Total points", icon: Trophy, tone: "text-amber-400 bg-amber-400/10" },
  { key: "bookmarks", label: "Bookmarked", icon: Bookmark, tone: "text-sky-400 bg-sky-400/10" },
  { key: "progress", label: "Overall progress", icon: Target, tone: "text-violet-400 bg-violet-400/10" },
];

function PersonalProgress({ stats, loading = false }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {CARDS.map(({ key, label, icon: Icon, tone }) => {
        const raw = stats[key] ?? 0;
        const value = key === "progress" ? `${raw}%` : raw;

        return (
          <div key={key} className="card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ink-3 sm:text-[13px]">{label}</p>
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
                <Icon size={16} />
              </span>
            </div>

            {loading ? (
              <div className="skeleton mt-3 h-8 w-16" />
            ) : (
              <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight text-ink sm:text-3xl">{value}</p>
            )}

            {key === "progress" && (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={raw} aria-valuemin={0} aria-valuemax={100} aria-label="Overall progress">
                <div className="h-full rounded-full bg-gradient-to-r from-brand to-[#ff8a4c] transition-all duration-700" style={{ width: `${loading ? 0 : raw}%` }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default PersonalProgress;
