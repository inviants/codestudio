import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  Search,
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  CircleDot,
  Code2,
  RefreshCw,
  X,
  Bookmark,
  BookmarkCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { getProblems } from "../services/problemService";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../components/ui/Toast";
import PageHeader from "../../components/ui/PageHeader";
import { DifficultyBadge } from "../../components/ui/Badge";

const difficulties = ["All", "Easy", "Medium", "Hard"];
const statuses = [
  { id: "all", label: "All" },
  { id: "todo", label: "To do" },
  { id: "attempted", label: "Attempted" },
  { id: "solved", label: "Solved" },
];

function Problems() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const [difficulty, setDifficulty] = useState("All");
  const [selectedTopic, setSelectedTopic] = useState("All");

  const [solvedProblems, setSolvedProblems] = useState(new Set());
  const [attemptedProblems, setAttemptedProblems] = useState(new Set());
  const [bookmarkedProblems, setBookmarkedProblems] = useState(new Set());

  const [userDataLoading, setUserDataLoading] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(null);

  // Load Problems
  const loadProblems = async (force = false) => {
    try {
      setLoading(true);
      setError("");

      const data = await getProblems({ force });

      setProblems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load problems.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProblems();
  }, []);

  // Fetch Submissions and Bookmarks
  useEffect(() => {
    let active = true;

    if (!user?.id) {
      setSolvedProblems(new Set());
      setAttemptedProblems(new Set());
      setBookmarkedProblems(new Set());
      setUserDataLoading(false);
      return;
    }

    // Fetch submissions and bookmarks
    const fetchUserData = async () => {
      try {
        const [submissionResult, bookmarkResult] = await Promise.all([
          supabase
            .from("submissions")
            .select("problem_id, status")
            .eq("user_id", user.id),

          supabase
            .from("bookmarks")
            .select("problem_id")
            .eq("user_id", user.id),
        ]);

        if (submissionResult.error) {
          throw submissionResult.error;
        }

        if (bookmarkResult.error) {
          throw bookmarkResult.error;
        }

        if (!active) return;

        const attempted = new Set();
        const solved = new Set();

        (submissionResult.data || []).forEach((item) => {
          const id = String(item.problem_id);

          // Any submission means attempted
          attempted.add(id);

          // Accepted submission means solved
          if (
            String(item.status || "").trim().toLowerCase() === "accepted"
          ) {
            solved.add(id);
          }
        });

        setAttemptedProblems(attempted);
        setSolvedProblems(solved);

        setBookmarkedProblems(
          new Set(
            (bookmarkResult.data || []).map((item) =>
              String(item.problem_id)
            )
          )
        );
      } catch (err) {
        console.error("Unable to fetch user problem data:", err);
      } finally {
        if (active) {
          setUserDataLoading(false);
        }
      }
    };

    setUserDataLoading(true);

    fetchUserData();

    // Listen for new submissions
    const channel = supabase
      .channel(`problems-submissions-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "submissions",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchUserData();
        }
      )
      .subscribe();

    // Refresh when returning to the page
    const handleFocus = () => {
      fetchUserData();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchUserData();
      }
    };

    window.addEventListener("focus", handleFocus);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    // Safety-net refresh (realtime + focus events handle the normal cases)
    const interval = setInterval(() => {
      fetchUserData();
    }, 30000);

    return () => {
      active = false;

      clearInterval(interval);

      window.removeEventListener("focus", handleFocus);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Toggle Bookmark
  const handleBookmark = async (problem) => {
    if (!user) return;

    const problemId = String(problem.id ?? problem.slug);

    if (bookmarkLoading === problemId) return;

    const isBookmarked = bookmarkedProblems.has(problemId);

    try {
      setBookmarkLoading(problemId);

      if (isBookmarked) {
        const { error } = await supabase
          .from("bookmarks")
          .delete()
          .eq("user_id", user.id)
          .eq("problem_id", problemId);

        if (error) throw error;

        setBookmarkedProblems((prev) => {
          const updated = new Set(prev);
          updated.delete(problemId);
          return updated;
        });
      } else {
        const { error } = await supabase
          .from("bookmarks")
          .insert({
            user_id: user.id,
            problem_id: problemId,
          });

        if (error) throw error;

        setBookmarkedProblems((prev) => {
          const updated = new Set(prev);
          updated.add(problemId);
          return updated;
        });

        toast.success("Problem saved to your bookmarks.");
      }
    } catch (err) {
      console.error("Bookmark operation failed:", err);
      toast.error(err.message || "Unable to update bookmark.");
    } finally {
      setBookmarkLoading(null);
    }
  };

  // Topics
  const topics = useMemo(() => {
    const uniqueTopics = [
      ...new Set(
        problems
          .map((problem) => problem.topic)
          .filter(Boolean)
          .flatMap((topic) =>
            topic.split(",").map((item) => item.trim())
          )
      ),
    ];

    return ["All", ...uniqueTopics];
  }, [problems]);

  // Filter Problems
  const filteredProblems = useMemo(() => {
    return problems.filter((problem) => {
      const matchesSearch =
        problem.title?.toLowerCase().includes(search.toLowerCase()) ||
        problem.topic?.toLowerCase().includes(search.toLowerCase()) ||
        problem.tags?.toLowerCase().includes(search.toLowerCase());

      const matchesDifficulty =
        difficulty === "All" ||
        problem.difficulty?.toLowerCase() === difficulty.toLowerCase();

      const matchesTopic =
        selectedTopic === "All" ||
        problem.topic
          ?.split(",")
          .map((topic) => topic.trim().toLowerCase())
          .includes(selectedTopic.toLowerCase());

      const id = String(problem.id ?? problem.slug);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "solved" && solvedProblems.has(id)) ||
        (statusFilter === "attempted" &&
          attemptedProblems.has(id) &&
          !solvedProblems.has(id)) ||
        (statusFilter === "todo" && !attemptedProblems.has(id));

      return matchesSearch && matchesDifficulty && matchesTopic && matchesStatus;
    });
  }, [
    problems,
    search,
    difficulty,
    selectedTopic,
    statusFilter,
    solvedProblems,
    attemptedProblems,
  ]);

  const hasFilters =
    search || difficulty !== "All" || selectedTopic !== "All" || statusFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setDifficulty("All");
    setSelectedTopic("All");
    setStatusFilter("all");
  };

  const statusOf = (problem) => {
    const id = String(problem.id ?? problem.slug);
    if (solvedProblems.has(id)) return "solved";
    if (attemptedProblems.has(id)) return "attempted";
    return "todo";
  };

  const StatusPill = ({ status }) => {
    if (userDataLoading) {
      return <LoaderCircle size={15} className="animate-spin text-ink-3" />;
    }

    const config = {
      solved: { icon: CheckCircle2, label: "Solved", cls: "text-success" },
      attempted: { icon: CircleDot, label: "Attempted", cls: "text-warning" },
      todo: { icon: CircleDashed, label: "To do", cls: "text-ink-3" },
    }[status];

    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${config.cls}`}>
        <Icon size={15} />
        {config.label}
      </span>
    );
  };

  const BookmarkButton = ({ problem }) => {
    const problemId = String(problem.id ?? problem.slug);
    const isBookmarked = bookmarkedProblems.has(problemId);

    if (!user) {
      return (
        <Link
          to="/code-studio/login"
          title="Log in to bookmark"
          aria-label="Log in to bookmark"
          className="inline-flex rounded-lg p-2 text-ink-3 transition hover:bg-white/[0.06] hover:text-ink"
        >
          <Bookmark size={18} />
        </Link>
      );
    }

    return (
      <button
        onClick={() => handleBookmark(problem)}
        disabled={bookmarkLoading === problemId}
        title={isBookmarked ? "Remove bookmark" : "Save problem"}
        aria-label={isBookmarked ? "Remove bookmark" : "Save problem"}
        aria-pressed={isBookmarked}
        className={`rounded-lg p-2 transition disabled:opacity-50 ${
          isBookmarked
            ? "bg-sky-400/10 text-sky-400"
            : "text-ink-3 hover:bg-white/[0.06] hover:text-ink"
        }`}
      >
        {bookmarkLoading === problemId ? (
          <LoaderCircle size={18} className="animate-spin" />
        ) : isBookmarked ? (
          <BookmarkCheck size={18} />
        ) : (
          <Bookmark size={18} />
        )}
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <PageHeader
        eyebrow="Practice"
        title="Practice"
        highlight="problems"
        description="Sharpen your problem-solving skills with curated challenges."
        actions={
          <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink">
            <Code2 size={16} className="text-brand" />
            {problems.length} problems
          </span>
        }
      />

      {/* Search and filters */}
      <div className="card mb-5 space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, topic or tag…"
              aria-label="Search problems"
              className="h-11 w-full rounded-xl border border-line-strong bg-surface-2 pl-11 pr-10 text-sm text-ink outline-none transition placeholder:text-ink-3 focus:border-brand focus:ring-4 focus:ring-brand/15"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-3 hover:text-ink"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Difficulty segmented control */}
          <div role="group" aria-label="Difficulty" className="flex rounded-xl border border-line bg-surface-2 p-1">
            {difficulties.map((item) => (
              <button
                key={item}
                onClick={() => setDifficulty(item)}
                aria-pressed={difficulty === item}
                className={`h-9 flex-1 rounded-lg px-3.5 text-xs font-semibold transition lg:flex-none ${
                  difficulty === item
                    ? "bg-brand text-white shadow"
                    : "text-ink-3 hover:text-ink"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <button
            onClick={() => loadProblems(true)}
            title="Refresh problems"
            aria-label="Refresh problems"
            className="hidden h-11 w-11 items-center justify-center rounded-xl border border-line-strong text-ink-3 transition hover:bg-white/[0.05] hover:text-ink lg:flex"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Topic chips (scroll sideways on small screens) */}
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {topics.map((topic) => (
            <button
              key={topic}
              onClick={() => setSelectedTopic(topic)}
              aria-pressed={selectedTopic === topic}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                selectedTopic === topic
                  ? "border-brand/40 bg-brand-soft text-brand"
                  : "border-line text-ink-3 hover:border-line-strong hover:text-ink"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        {/* Status tabs */}
        {user && (
          <div className="flex items-center gap-1 border-t border-line pt-4" role="group" aria-label="Status">
            {statuses.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setStatusFilter(id)}
                aria-pressed={statusFilter === id}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === id ? "bg-white/10 text-ink" : "text-ink-3 hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Problem list */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-bold text-ink">All problems</h2>
            <p className="mt-0.5 text-xs text-ink-3" aria-live="polite">
              Showing {filteredProblems.length} of {problems.length} problems
            </p>
          </div>

          {hasFilters && (
            <button onClick={clearFilters} className="text-xs font-semibold text-brand hover:underline">
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="divide-y divide-line" role="status" aria-label="Loading problems">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-5">
                <div className="skeleton h-4 w-6" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-1/3" />
                  <div className="skeleton h-3 w-1/5" />
                </div>
                <div className="skeleton hidden h-6 w-16 sm:block" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="px-5 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/10 text-danger">
              <AlertCircle size={22} />
            </span>
            <p className="mt-4 font-semibold text-ink">Unable to load problems</p>
            <p className="mt-1.5 text-sm text-ink-3">{error}</p>
            <button
              onClick={() => loadProblems(true)}
              className="mt-5 inline-flex h-10 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              Try again
            </button>
          </div>
        ) : filteredProblems.length === 0 ? (
          <div className="px-5 py-20 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] text-ink-3">
              <Search size={22} />
            </span>
            <h3 className="mt-4 font-semibold text-ink">No problems found</h3>
            <p className="mt-1.5 text-sm text-ink-3">Try changing your search or filters.</p>
            <button onClick={clearFilters} className="mt-4 text-sm font-semibold text-brand hover:underline">
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop / tablet table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="border-b border-line bg-white/[0.02] text-[11px] uppercase tracking-wider text-ink-3">
                  <tr>
                    <th scope="col" className="px-6 py-3.5 font-semibold">Problem</th>
                    <th scope="col" className="hidden px-4 py-3.5 font-semibold lg:table-cell">Topic</th>
                    <th scope="col" className="px-4 py-3.5 font-semibold">Difficulty</th>
                    <th scope="col" className="px-4 py-3.5 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3.5 font-semibold"><span className="sr-only">Save</span></th>
                    <th scope="col" className="px-6 py-3.5 text-right font-semibold"><span className="sr-only">Action</span></th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {filteredProblems.map((problem, index) => (
                    <tr key={problem.slug || index} className="group transition-colors hover:bg-white/[0.03]">
                      <td className="px-6 py-4">
                        <Link to={`/code-studio/problems/${problem.slug}`} className="flex items-center gap-4">
                          <span className="w-5 text-xs tabular-nums text-ink-3">{String(index + 1).padStart(2, "0")}</span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-ink transition group-hover:text-brand">{problem.title}</span>
                            <span className="mt-0.5 block max-w-xs truncate text-xs text-ink-3">{problem.tags || "DSA"}</span>
                          </span>
                        </Link>
                      </td>

                      <td className="hidden max-w-[200px] truncate px-4 py-4 text-sm text-ink-3 lg:table-cell">{problem.topic || "General"}</td>

                      <td className="px-4 py-4"><DifficultyBadge difficulty={problem.difficulty} /></td>

                      <td className="px-4 py-4"><StatusPill status={statusOf(problem)} /></td>

                      <td className="px-2 py-4"><BookmarkButton problem={problem} /></td>

                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/code-studio/problems/${problem.slug}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3.5 text-xs font-semibold text-ink transition hover:border-brand hover:bg-brand hover:text-white"
                        >
                          Solve <ArrowUpRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-line md:hidden">
              {filteredProblems.map((problem, index) => (
                <li key={problem.slug || index} className="flex items-start gap-3 px-4 py-4">
                  <Link to={`/code-studio/problems/${problem.slug}`} className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink">{problem.title}</span>
                    <span className="mt-1 block truncate text-xs text-ink-3">{problem.topic || "General"}</span>
                    <span className="mt-2.5 flex flex-wrap items-center gap-3">
                      <DifficultyBadge difficulty={problem.difficulty} />
                      <StatusPill status={statusOf(problem)} />
                    </span>
                  </Link>
                  <BookmarkButton problem={problem} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-ink-3">
        More challenges are added regularly. Keep practising!
      </p>
    </div>
  );
}

export default Problems;
