import { Code2 } from "lucide-react";

export default function Logo({ size = "md", showText = true, className = "" }) {
  const box = size === "lg" ? "h-12 w-12 rounded-2xl" : "h-9 w-9 rounded-[10px]";
  const icon = size === "lg" ? 24 : 18;

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span
        className={`${box} flex shrink-0 items-center justify-center bg-gradient-to-br from-[#ff6a2b] to-brand text-white shadow-lg shadow-brand/25 ring-1 ring-white/10`}
      >
        <Code2 size={icon} strokeWidth={2.2} />
      </span>

      {showText && (
        <span className="leading-none">
          <span className="block text-[15px] font-extrabold tracking-tight text-ink">
            INVIANTS
          </span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-3">
            Code Studio
          </span>
        </span>
      )}
    </span>
  );
}
