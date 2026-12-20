import { useNow } from "../../dsaprob/hooks/useNow";

const pad = (n) => String(n).padStart(2, "0");

// Ticking countdown to an ISO date. `compact` renders a single mono string.
export default function Countdown({ to, compact = false, label }) {
  const now = useNow(1000);
  const diff = Math.max(0, new Date(to).getTime() - now);

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  if (compact) {
    return (
      <time className="font-mono tabular-nums" dateTime={to}>
        {days > 0 && `${days}d `}
        {pad(hours)}:{pad(minutes)}:{pad(seconds)}
      </time>
    );
  }

  const units = [
    ["Days", days],
    ["Hours", hours],
    ["Mins", minutes],
    ["Secs", seconds],
  ];

  return (
    <div role="timer" aria-label={label}>
      <div className="flex gap-2 sm:gap-3">
        {units.map(([name, value]) => (
          <div
            key={name}
            className="flex w-[60px] flex-col items-center rounded-xl border border-line bg-white/[0.04] py-2.5 sm:w-[72px] sm:py-3"
          >
            <span className="font-mono text-2xl font-bold tabular-nums text-ink sm:text-3xl">{pad(value)}</span>
            <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-3">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
