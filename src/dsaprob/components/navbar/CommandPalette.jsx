import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  CornerDownLeft,
  LayoutDashboard,
  BookOpen,
  FileCode2,
  Trophy,
  Swords,
  Code2,
  UserCircle,
  FileText,
} from "lucide-react";

import { DifficultyBadge } from "../../../components/ui/Badge";

const PAGES = [
  { id: "p-dash", title: "Dashboard", hint: "Overview & progress", to: "/code-studio", icon: LayoutDashboard },
  { id: "p-problems", title: "DSA Problems", hint: "Browse all problems", to: "/code-studio/problems", icon: BookOpen },
  { id: "p-subs", title: "Submissions", hint: "Your attempt history", to: "/code-studio/submissions", icon: FileCode2 },
  { id: "p-contests", title: "Contests", hint: "Live & upcoming contests", to: "/code-studio/contests", icon: Swords },
  { id: "p-lb", title: "Leaderboard", hint: "Community rankings", to: "/code-studio/leaderboard", icon: Trophy },
  { id: "p-lang", title: "Programming Languages", hint: "Courses & notes", to: "/code-studio/programming-languages", icon: Code2 },
  { id: "p-profile", title: "My Profile", hint: "Account settings", to: "/code-studio/profile", icon: UserCircle },
];

export default function CommandPalette({ onClose, problems = [] }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  // Focus the search box as soon as the palette mounts
  useEffect(() => {
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    const pages = PAGES.filter(
      (page) => !q || `${page.title} ${page.hint}`.toLowerCase().includes(q)
    ).map((page) => ({ ...page, kind: "page" }));

    const matchingProblems = problems
      .filter(
        (problem) =>
          !q ||
          `${problem.title} ${problem.topic} ${problem.tags}`
            .toLowerCase()
            .includes(q)
      )
      .slice(0, q ? 8 : 5)
      .map((problem) => ({
        id: `prob-${problem.slug}`,
        kind: "problem",
        title: problem.title,
        hint: problem.topic,
        difficulty: problem.difficulty,
        to: `/code-studio/problems/${problem.slug}`,
      }));

    return [
      ...(pages.length ? [{ heading: "Pages" }, ...pages.slice(0, q ? 6 : 5)] : []),
      ...(matchingProblems.length ? [{ heading: "Problems" }, ...matchingProblems] : []),
    ];
  }, [query, problems]);

  const selectable = results.filter((item) => !item.heading);

  // Keep the highlighted row in range
  const activeIndex = Math.min(active, Math.max(selectable.length - 1, 0));

  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, results]);

  const go = (item) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (i + 1) % Math.max(selectable.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (i - 1 + selectable.length) % Math.max(selectable.length, 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(selectable[activeIndex]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  };

  let selectableIndex = -1;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <button
        aria-label="Close search"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 animate-fade-in cursor-default bg-black/70 backdrop-blur-sm"
      />

      <div
        className="relative w-full max-w-xl animate-pop-in overflow-hidden rounded-2xl border border-line-strong bg-surface-2 shadow-pop"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={18} className="shrink-0 text-ink-3" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-label="Search problems and pages"
            placeholder="Search problems, topics, pages…"
            className="h-14 w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-3"
          />
          <kbd className="rounded-md border border-line bg-surface-3 px-1.5 py-0.5 text-[10px] font-medium text-ink-3">
            Esc
          </kbd>
        </div>

        <div
          id="palette-list"
          ref={listRef}
          role="listbox"
          className="max-h-[52vh] overflow-y-auto p-2"
        >
          {selectable.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <Search size={26} className="mx-auto mb-3 text-ink-3" />
              <p className="text-sm font-medium text-ink">
                No results for “{query}”
              </p>
              <p className="mt-1 text-xs text-ink-3">
                Try a problem name, a topic like “Arrays”, or a page name.
              </p>
            </div>
          ) : (
            results.map((item) => {
              if (item.heading) {
                return (
                  <p
                    key={`h-${item.heading}`}
                    className="px-3 pb-1.5 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-3/80 first:pt-1"
                  >
                    {item.heading}
                  </p>
                );
              }

              selectableIndex += 1;
              const index = selectableIndex;
              const isActive = index === activeIndex;
              const Icon = item.icon || FileText;

              return (
                <button
                  key={item.id}
                  role="option"
                  aria-selected={isActive}
                  onMouseMove={() => setActive(index)}
                  onClick={() => go(item)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    isActive ? "bg-brand-soft" : ""
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                      isActive
                        ? "border-brand/30 bg-brand/10 text-brand"
                        : "border-line bg-surface-3 text-ink-3"
                    }`}
                  >
                    <Icon size={16} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      {item.title}
                    </span>
                    {item.hint && (
                      <span className="block truncate text-xs text-ink-3">
                        {item.hint}
                      </span>
                    )}
                  </span>

                  {item.difficulty && (
                    <DifficultyBadge difficulty={item.difficulty} />
                  )}

                  {isActive && (
                    <CornerDownLeft size={15} className="shrink-0 text-ink-3" />
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-surface px-4 py-2.5 text-[11px] text-ink-3">
          <span className="flex items-center gap-3">
            <span><kbd className="font-sans">↑↓</kbd> navigate</span>
            <span><kbd className="font-sans">↵</kbd> open</span>
          </span>
          <span>{selectable.length} result{selectable.length === 1 ? "" : "s"}</span>
        </div>
      </div>
    </div>
  );
}
