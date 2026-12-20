import { Trophy, Medal, Info, AlertCircle } from "lucide-react";
import { POINTS, WRONG_ATTEMPT_PENALTY_MIN } from "../../services/contestScoring";

const letter = (i) => String.fromCharCode(65 + i);

function Cell({ cell, start }) {
  if (!cell) return <span className="text-ink-3/50">–</span>;

  if (cell.solved) {
    const mins = Math.max(0, Math.floor((new Date(cell.at) - new Date(start)) / 60000));
    return (
      <span className="inline-flex flex-col items-center leading-tight">
        <span className="text-sm font-bold text-success">+{cell.wrong || ""}</span>
        <span className="text-[10px] text-ink-3">{mins}m</span>
      </span>
    );
  }

  return <span className="text-sm font-bold text-danger">-{cell.wrong}</span>;
}

const RANK_STYLE = {
  1: "bg-amber-400/15 text-amber-400",
  2: "bg-slate-300/15 text-slate-300",
  3: "bg-orange-400/15 text-orange-400",
};

export default function Standings({ contest, standings, loading, error, currentUserId, live }) {
  if (loading) {
    return (
      <div className="space-y-2 p-5" role="status" aria-label="Loading standings">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-12" />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-14 text-center">
        <AlertCircle size={26} className="mx-auto text-danger" />
        <p className="mt-3 text-sm font-semibold text-ink">Standings unavailable</p>
        <p className="mx-auto mt-1 max-w-sm text-xs text-ink-3">{error}</p>
      </div>
    );
  }

  if (standings.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-ink-3"><Trophy size={22} /></span>
        <p className="mt-4 font-semibold text-ink">No submissions yet</p>
        <p className="mt-1.5 text-sm text-ink-3">
          {live ? "Be the first to solve a problem!" : "Nobody scored in this contest."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left">
          <thead className="border-b border-line bg-white/[0.02] text-[11px] uppercase tracking-wider text-ink-3">
            <tr>
              <th scope="col" className="w-16 px-5 py-3.5 font-semibold">Rank</th>
              <th scope="col" className="px-3 py-3.5 font-semibold">Participant</th>
              <th scope="col" className="px-3 py-3.5 text-right font-semibold">Points</th>
              <th scope="col" className="px-3 py-3.5 text-right font-semibold">Penalty</th>
              {contest.problem_slugs.map((slug, i) => (
                <th key={slug} scope="col" className="w-14 px-2 py-3.5 text-center font-semibold" title={slug}>
                  {letter(i)}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {standings.map((row) => {
              const isMe = row.userId === String(currentUserId);

              return (
                <tr key={row.userId} className={isMe ? "bg-brand-soft" : "transition-colors hover:bg-white/[0.03]"}>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold ${RANK_STYLE[row.rank] || "text-ink-2"}`}>
                      {row.rank <= 3 ? <Medal size={16} /> : row.rank}
                    </span>
                  </td>

                  <td className="px-3 py-3.5">
                    <span className="block text-sm font-semibold text-ink">
                      {row.name}
                      {isMe && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">You</span>}
                    </span>
                    {row.username && <span className="block text-xs text-ink-3">{row.username}</span>}
                  </td>

                  <td className="px-3 py-3.5 text-right text-sm font-bold tabular-nums text-ink">{row.points}</td>
                  <td className="px-3 py-3.5 text-right text-sm tabular-nums text-ink-3">{row.solved ? row.penalty : "–"}</td>

                  {contest.problem_slugs.map((slug) => (
                    <td key={slug} className="px-2 py-3.5 text-center">
                      <Cell cell={row.problems[slug]} start={contest.start_time} />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="flex items-start gap-2 border-t border-line px-5 py-3.5 text-xs leading-5 text-ink-3">
        <Info size={14} className="mt-0.5 shrink-0" />
        <span>
          Points: Easy {POINTS.easy}, Medium {POINTS.medium}, Hard {POINTS.hard}. Ties are broken by penalty
          (minutes to each accepted solution + {WRONG_ATTEMPT_PENALTY_MIN} per wrong attempt). Only registered
          participants' submissions made during the contest count.
          {live && " Updates every 30 seconds."}
        </span>
      </p>
    </>
  );
}
