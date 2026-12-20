import { Suspense, useEffect, useMemo, useState } from "react";
import { Outlet, useLocation, useMatch } from "react-router-dom";

import Navbar from "../components/navbar/Navbar";
import Sidebar from "../components/sidebar/Sidebar";
import CommandPalette from "../components/navbar/CommandPalette";
import PageLoader from "../../components/ui/PageLoader";

import { useProblems } from "../hooks/useProblems";

const COLLAPSE_KEY = "cs-sidebar-collapsed";

function DSALayout() {
  const location = useLocation();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSE_KEY) === "1"
  );

  const { problems } = useProblems();

  // The problem workspace needs every pixel for the editor, so the sidebar
  // becomes an on-demand overlay there instead of a fixed column.
  const focusMode = !!useMatch("/code-studio/problems/:slug");

  // Extract unique topics
  const topics = useMemo(
    () => [
      ...new Map(
        problems
          .filter((problem) => problem.topic)
          .flatMap((problem) =>
            problem.topic.split(",").map((name) => name.trim())
          )
          .filter(Boolean)
          .map((name) => [name.toLowerCase(), { name }])
      ).values(),
    ],
    [problems]
  );

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      localStorage.setItem(COLLAPSE_KEY, value ? "0" : "1");
      return !value;
    });
  };

  // Close the mobile drawer whenever the route changes
  // (state adjusted during render, the recommended alternative to an effect)
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setMobileMenu(false);
  }

  // Global shortcuts: Ctrl/Cmd + K opens search, Escape closes the drawer
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }

      if (event.key === "Escape") setMobileMenu(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Lock page scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenu]);

  const sidebarOffset = focusMode
    ? ""
    : collapsed
      ? "lg:pl-[76px]"
      : "lg:pl-[264px]";

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only z-[200] rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <Navbar
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
        onOpenSearch={() => setPaletteOpen(true)}
        overlayNav={focusMode}
      />

      <Sidebar
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        overlay={focusMode}
      />

      <main
        id="main-content"
        className={`min-h-screen pt-16 transition-[padding] duration-300 ${sidebarOffset}`}
      >
        <div key={location.pathname} className="animate-fade-in">
          <Suspense fallback={<PageLoader />}>
            <Outlet
              context={{
                topics,
                totalTopics: topics.length,
              }}
            />
          </Suspense>
        </div>
      </main>

      {paletteOpen && (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          problems={problems}
        />
      )}
    </div>
  );
}

export default DSALayout;
