import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Labelled input with leading icon. Optional password visibility toggle.
export default function AuthField({
  label,
  icon: Icon,
  type = "text",
  hint,
  action,
  error,
  ...props
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label htmlFor={id} className="text-[13px] font-medium text-ink-2">
          {label}
        </label>
        {action}
      </div>

      <div
        className={`flex items-center gap-3 rounded-xl border bg-surface px-3.5 transition focus-within:ring-4 ${
          error
            ? "border-danger/60 focus-within:ring-danger/10"
            : "border-line-strong focus-within:border-brand focus-within:ring-brand/15"
        }`}
      >
        {Icon && <Icon size={17} className="shrink-0 text-ink-3" />}

        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={hint || error ? `${id}-hint` : undefined}
          className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-3/70"
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            className="rounded-md p-1 text-ink-3 transition hover:text-ink"
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>

      {(error || hint) && (
        <p id={`${id}-hint`} className={`mt-1.5 text-xs ${error ? "text-danger" : "text-ink-3"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
