import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  Search,
  Menu,
  X,
  ChevronDown,
  LogOut,
  UserCircle,
  Trophy,
  FlaskConical,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import { DEMO_MODE } from "../../../lib/supabase";
import Logo from "../../../components/ui/Logo";

const isMac =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

function Avatar({ src, name, size = "h-8 w-8" }) {
  const initial = (name || "?").trim().charAt(0).toUpperCase();

  return (
    <span
      className={`${size} flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#ff6a2b] to-brand text-xs font-bold text-white ring-1 ring-white/15`}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        initial
      )}
    </span>
  );
}

export default function Navbar({
  mobileMenu,
  setMobileMenu,
  onOpenSearch,
  overlayNav = false,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();
  const { user, profile, signOut, loading } = useAuth();

  const fullName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Developer";

  const handle = profile?.username ? `@${profile.username}` : user?.email;

  const avatar =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture;

  // Close the profile menu with Escape
  useEffect(() => {
    if (!profileOpen) return;
    const onKey = (e) => e.key === "Escape" && setProfileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profileOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      const { error } = await signOut();

      if (error) {
        console.error("Logout failed:", error.message);
        return;
      }

      setProfileOpen(false);
      navigate("/code-studio/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between gap-3 border-b border-line bg-canvas/80 px-3 backdrop-blur-xl sm:px-5">
      {/* BRAND */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label={mobileMenu ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenu}
          aria-controls="app-sidebar"
          className={`rounded-lg p-2 text-ink-2 transition hover:bg-white/10 hover:text-ink ${
            overlayNav ? "" : "lg:hidden"
          }`}
        >
          {mobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>

        <NavLink to="/code-studio" aria-label="INVIANTS Code Studio home">
          <Logo />
        </NavLink>
      </div>

      {/* SEARCH TRIGGER (opens the command palette) */}
      <button
        type="button"
        onClick={onOpenSearch}
        aria-label="Search problems and pages"
        className="group mx-auto hidden h-10 w-full max-w-md items-center gap-3 rounded-xl border border-line bg-surface px-3.5 text-left transition hover:border-line-strong hover:bg-surface-2 md:flex"
      >
        <Search size={16} className="shrink-0 text-ink-3" />
        <span className="flex-1 truncate text-[13px] text-ink-3">
          Search problems, topics, pages…
        </span>
        <kbd className="rounded-md border border-line bg-surface-3 px-1.5 py-0.5 font-sans text-[10px] font-medium text-ink-3">
          {isMac ? "⌘" : "Ctrl"} K
        </kbd>
      </button>

      {/* ACTIONS */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        {DEMO_MODE && (
          <span
            title="Running against local demo data. Nothing is saved to the real database."
            className="hidden items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 lg:inline-flex"
          >
            <FlaskConical size={12} />
            Demo mode
          </span>
        )}

        <button
          onClick={onOpenSearch}
          aria-label="Search"
          className="rounded-lg p-2.5 text-ink-2 transition hover:bg-white/10 hover:text-ink md:hidden"
        >
          <Search size={19} />
        </button>

        {loading ? (
          <div className="skeleton h-9 w-24" />
        ) : user ? (
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              className="flex items-center gap-2 rounded-xl p-1.5 pr-2 transition hover:bg-white/[0.06]"
            >
              <Avatar src={avatar} name={fullName} />

              <span className="hidden text-left sm:block">
                <span className="block max-w-[120px] truncate text-xs font-semibold text-ink">
                  {fullName}
                </span>
                <span className="block max-w-[120px] truncate text-[10px] text-ink-3">
                  {handle}
                </span>
              </span>

              <ChevronDown
                size={14}
                className={`hidden text-ink-3 transition sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileOpen && (
              <>
                <button
                  aria-label="Close profile menu"
                  tabIndex={-1}
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setProfileOpen(false)}
                />

                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 animate-pop-in overflow-hidden rounded-2xl border border-line-strong bg-surface-2 shadow-pop"
                >
                  <div className="flex items-center gap-3 border-b border-line p-4">
                    <Avatar src={avatar} name={fullName} size="h-10 w-10" />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {fullName}
                      </p>
                      <p className="truncate text-xs text-ink-3">{user.email}</p>
                    </div>
                  </div>

                  <div className="p-1.5">
                    {[
                      { label: "My Profile", icon: UserCircle, to: "/code-studio/profile" },
                      { label: "Leaderboard", icon: Trophy, to: "/code-studio/leaderboard" },
                    ].map(({ label, icon: Icon, to }) => (
                      <button
                        key={to}
                        role="menuitem"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate(to);
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink-2 transition hover:bg-white/[0.06] hover:text-ink"
                      >
                        <Icon size={17} />
                        {label}
                      </button>
                    ))}

                    <div className="my-1.5 h-px bg-line" />

                    <button
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-danger transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <LogOut size={17} />
                      {loggingOut ? "Signing out…" : "Log out"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/code-studio/login")}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-ink-2 transition hover:bg-white/10 hover:text-ink"
            >
              Log in
            </button>

            <button
              onClick={() => navigate("/code-studio/signup")}
              className="rounded-lg bg-brand px-4 py-2.5 text-xs font-bold text-white transition hover:bg-brand-hover"
            >
              Sign up
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
