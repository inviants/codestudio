import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-surface text-brand">
          <Compass size={28} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Error 404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Page not found</h1>
        <p className="mt-3 text-[15px] leading-6 text-ink-3">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/code-studio"
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-white transition hover:bg-brand-hover"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
      </div>
    </div>
  );
}
