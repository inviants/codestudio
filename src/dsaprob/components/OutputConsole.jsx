import { Terminal, ChevronDown, CheckCircle2, XCircle, LoaderCircle } from "lucide-react";

const STATUS = {
  accepted: { label: "Accepted", cls: "bg-success/10 text-success" },
  error: { label: "Error", cls: "bg-danger/10 text-danger" },
  running: { label: "Running…", cls: "bg-info/10 text-info" },
  idle: { label: "Ready", cls: "bg-white/[0.06] text-ink-3" },
};

function OutputConsole({ output = "", status = "idle", isOpen = true, setIsOpen }) {
  const current = STATUS[status] || STATUS.idle;

  return (
    <div className="shrink-0 border-t border-line bg-surface">
      <button
        onClick={() => setIsOpen?.(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between px-4 py-2.5 transition hover:bg-white/[0.03]"
      >
        <span className="flex items-center gap-2.5 text-xs font-semibold text-ink-2">
          <Terminal size={15} />
          Console
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${current.cls}`}>
            {status === "accepted" && <CheckCircle2 size={11} />}
            {status === "error" && <XCircle size={11} />}
            {status === "running" && <LoaderCircle size={11} className="animate-spin" />}
            {current.label}
          </span>
        </span>

        <ChevronDown size={15} className={`text-ink-3 transition ${isOpen ? "" : "rotate-180"}`} />
      </button>

      {isOpen && (
        <div className="max-h-56 overflow-y-auto border-t border-line px-4 py-3" aria-live="polite">
          <pre className="min-h-12 whitespace-pre-wrap font-mono text-xs leading-6 text-ink-2">
            {output || "Your output will appear here."}
          </pre>
        </div>
      )}
    </div>
  );
}

export default OutputConsole;
