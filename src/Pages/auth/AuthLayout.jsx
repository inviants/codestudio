import { Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { CheckCircle2, Zap, BarChart3, Layers } from "lucide-react";

import Logo from "../../components/ui/Logo";
import { useAuth } from "../../context/AuthContext";

const features = [
  { icon: Layers, title: "Curated DSA problems", text: "Easy to hard, grouped by topic, with starter code in 4 languages." },
  { icon: Zap, title: "Run code instantly", text: "Write, run and submit in an in-browser editor. No setup required." },
  { icon: BarChart3, title: "Track your growth", text: "Streaks, points and a live leaderboard keep you motivated." },
];

// Decorative code card shown on the brand panel
function CodePreview() {
  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-5 font-mono text-[12.5px] leading-6 shadow-2xl backdrop-blur">
      <div className="mb-3 flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 text-[11px] text-white/40">two_sum.py</span>
      </div>
      <p><span className="text-[#c792ea]">def</span> <span className="text-[#82aaff]">two_sum</span><span className="text-white/70">(nums, target):</span></p>
      <p className="pl-4 text-white/70">seen = {"{}"}</p>
      <p className="pl-4"><span className="text-[#c792ea]">for</span> <span className="text-white/70">i, n</span> <span className="text-[#c792ea]">in</span> <span className="text-[#82aaff]">enumerate</span><span className="text-white/70">(nums):</span></p>
      <p className="pl-8 text-white/70">need = target - n</p>
      <p className="pl-8"><span className="text-[#c792ea]">if</span> <span className="text-white/70">need</span> <span className="text-[#c792ea]">in</span> <span className="text-white/70">seen:</span></p>
      <p className="pl-12"><span className="text-[#c792ea]">return</span> <span className="text-white/70">[seen[need], i]</span></p>
      <p className="pl-8 text-white/70">seen[n] = i</p>
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-300">
        <CheckCircle2 size={14} /> Accepted · 12 ms · 3.2 MB
      </div>
    </div>
  );
}

export default function AuthLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Password-reset links arrive with a temporary session; let those through.
  const isReset = location.pathname.endsWith("/reset-password");

  if (!loading && user && !isReset) {
    const from = location.state?.from?.pathname || "/code-studio";
    return <Navigate to={from} replace />;
  }

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_1fr]">
      {/* BRAND PANEL */}
      <aside className="relative hidden overflow-hidden border-r border-line lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,rgba(240,68,11,0.28),transparent_70%),radial-gradient(50%_40%_at_100%_100%,rgba(240,68,11,0.14),transparent_70%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        />

        <div className="relative"><Logo size="lg" /></div>

        <div className="relative my-8 space-y-8 tall:my-10 tall:space-y-10">
          <div>
            <h2 className="max-w-md text-4xl font-bold leading-[1.1] tracking-tight text-ink xl:text-5xl">
              Become the developer
              <span className="text-brand"> companies hire.</span>
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-ink-2">
              Practice data structures &amp; algorithms, learn languages and
              compete with your batch — all in one place.
            </p>
          </div>

          <CodePreview />

          <ul className="hidden max-w-lg gap-4 tall:grid">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-white/[0.04] text-brand">
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{title}</span>
                  <span className="block text-[13px] leading-5 text-ink-3">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-ink-3">© 2026 INVIANTS. Built for developers.</p>
      </aside>

      {/* FORM PANEL */}
      <main className="flex min-h-screen flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden"><Logo /></div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 items-center py-10">
          <div className="w-full animate-fade-up">
            <Suspense fallback={<div className="skeleton h-96 w-full" />}>
              <Outlet />
            </Suspense>
          </div>
        </div>

        <p className="text-center text-[11px] text-ink-3 lg:hidden">
          © 2026 INVIANTS. Built for developers.
        </p>
      </main>
    </div>
  );
}
