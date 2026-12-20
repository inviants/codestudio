import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LockKeyhole, Mail, ArrowRight, ShieldCheck } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import Logo from "../../components/ui/Logo";

function CodeStudioGuard() {
  const { user, loading, signOut } = useAuth();
  const location = useLocation();

  const [access, setAccess] = useState({
    checking: true,
    allowed: false,
    error: null,
  });

  useEffect(() => {
    if (loading) return;

    if (!user) {
      setAccess({
        checking: false,
        allowed: false,
        error: null,
      });
      return;
    }

    let active = true;
    let checking = false;

    const checkAccess = async () => {
      if (checking) return;

      checking = true;

      try {
        const { data, error } = await supabase.functions.invoke(
          "verify-code-studio-access"
        );

        if (!active) return;

        if (error || !data?.success) {
          setAccess({
            checking: false,
            allowed: false,
            error: "Unable to verify access. Please try again.",
          });
          return;
        }

        setAccess({
          checking: false,
          allowed: data.allowed === true,
          error: null,
        });
      } catch {
        if (!active) return;

        setAccess({
          checking: false,
          allowed: false,
          error: "Access verification failed. Please try again.",
        });
      } finally {
        checking = false;
      }
    };

    checkAccess();

    const interval = setInterval(checkAccess, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [user?.id, loading]);

  if (loading || (user && access.checking)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-5">
        <div className="text-center" role="status">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-white/10 border-t-brand" />
          <p className="mt-5 text-sm font-medium text-ink">
            {loading ? "Loading your account" : "Verifying your access"}
          </p>
          <p className="mt-1 text-xs text-ink-3">
            {loading ? "Just a moment…" : "Please wait while we check your permissions."}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/code-studio/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (!access.allowed) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-5 py-12">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_0%,rgba(240,68,11,0.18),transparent_70%)]"
        />

        <div className="relative w-full max-w-lg">
          <div className="mb-10 flex justify-center">
            <Logo />
          </div>

          <div className="card p-8 text-center sm:p-10">
            <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-surface-2">
              <LockKeyhole size={27} strokeWidth={1.7} className="text-ink" />
            </div>

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-warning/20 bg-warning/10 px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-warning" />
              <span className="text-[11px] font-semibold uppercase tracking-wide text-warning">
                Access required
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              You're almost there.
            </h1>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-ink-3 sm:text-base">
              Code Studio access is not enabled for your account yet. Contact
              our team to request access and start your coding journey.
            </p>

            <div className="mt-7 rounded-xl border border-line bg-surface-2 p-4 text-left">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
                Signed in as
              </p>
              <p className="break-all text-sm font-medium text-ink">{user.email}</p>
            </div>

            <a
              href={`mailto:inviants@gmail.com?subject=${encodeURIComponent(
                "Request for Code Studio Access"
              )}&body=${encodeURIComponent(
                `Hello Inviants Team,\n\nI would like to request access to Code Studio.\n\nMy registered email: ${user.email}\n\nPlease enable access for my account.\n\nThank you.`
              )}`}
              className="group mt-7 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-brand text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover"
            >
              <Mail size={17} />
              Request access
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </a>

            <p className="mt-4 text-xs text-ink-3">
              Please email us using your registered account email.
            </p>

            {access.error && (
              <p role="alert" className="mt-4 text-xs text-danger">{access.error}</p>
            )}

            <div className="mt-6 flex items-center justify-center gap-5 text-sm font-medium text-ink-3">
              <button onClick={() => window.location.reload()} className="transition hover:text-ink">
                Check again
              </button>
              <span className="h-3 w-px bg-line" />
              <button onClick={() => signOut()} className="transition hover:text-ink">
                Sign out
              </button>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-ink-3">
            <ShieldCheck size={14} />
            <span>Protected access by Inviants</span>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

export default CodeStudioGuard;