import { useMemo, useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

import { useProblems } from "../hooks/useProblems";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import WelcomeSection from "../components/dashboard/WelcomeSection";
import PersonalProgress from "../components/dashboard/PersonalProgress";
import ContinueLearning from "../components/dashboard/ContinueLearning";
import ProblemLibrary from "../components/dashboard/ProblemLibrary";
import ProgrammingLanguagesCard from "../components/dashboard/ProgrammingLanguagesCard";
import UpNext from "../components/dashboard/UpNext";

const POINTS = {
  easy: 10,
  medium: 20,
  hard: 40,
};

function Dashboard() {
  const { problems = [], loading, error, refetch } = useProblems();
  const { user } = useAuth();

  const userId = user?.id ?? null;

  const [userStats, setUserStats] = useState({
    solvedIds: [],
    bookmarks: 0,
    loading: false,
  });

  // Fetch logged-in user's progress
  useEffect(() => {
    let active = true;
    let channel = null;

    async function fetchUserStats() {
      if (!userId) {
        setUserStats({
          solvedIds: [],
          bookmarks: 0,
          loading: false,
        });
        return;
      }

      setUserStats((prev) => ({
        ...prev,
        loading: true,
      }));

      try {
        const [submissionResult, bookmarkResult] = await Promise.all([
          supabase
            .from("submissions")
            .select("problem_id, status")
            .eq("user_id", userId),

          supabase
            .from("bookmarks")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId),
        ]);

        if (submissionResult.error) throw submissionResult.error;
        if (bookmarkResult.error) throw bookmarkResult.error;

        if (!active) return;

        const solvedIds = new Set();

        (submissionResult.data || []).forEach((item) => {
          if (
            item?.problem_id != null &&
            String(item.status || "").trim().toLowerCase() === "accepted"
          ) {
            solvedIds.add(String(item.problem_id));
          }
        });

        setUserStats({
          solvedIds: [...solvedIds],
          bookmarks: bookmarkResult.count || 0,
          loading: false,
        });
      } catch (err) {
        console.error("Dashboard progress error:", err);

        if (active) {
          setUserStats({
            solvedIds: [],
            bookmarks: 0,
            loading: false,
          });
        }
      }
    }

    fetchUserStats();

    // Create Realtime channel only when user is logged in
    if (userId) {
      channel = supabase
        .channel(`dashboard-progress-${userId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "submissions",
            filter: `user_id=eq.${userId}`,
          },
          () => {
            fetchUserStats();
          }
        )
        .subscribe();
    }

    return () => {
      active = false;

      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [userId]);

  // Calculate Dashboard Statistics and Points
  const stats = useMemo(() => {
    const validProblems = problems.filter(Boolean);

    const total = validProblems.length;

    const easy = validProblems.filter(
      (p) => String(p.difficulty || "").toLowerCase() === "easy"
    ).length;

    const medium = validProblems.filter(
      (p) => String(p.difficulty || "").toLowerCase() === "medium"
    ).length;

    const hard = validProblems.filter(
      (p) => String(p.difficulty || "").toLowerCase() === "hard"
    ).length;

    const topics = new Set(
      validProblems
        .map((p) => p.topic)
        .filter(Boolean)
        .flatMap((topic) =>
          topic.split(",").map((t) => t.trim()).filter(Boolean)
        )
    );

    // Match unique Accepted submissions with available problems
    const solvedIdSet = new Set(userStats.solvedIds);

    const solvedProblems = validProblems.filter((problem) => {
      const problemId = problem.id ?? problem.slug;

      if (problemId == null) return false;

      return solvedIdSet.has(String(problemId));
    });

    // Calculate points according to difficulty
    const points = solvedProblems.reduce((totalPoints, problem) => {
      const difficulty = String(problem.difficulty || "").toLowerCase();

      return totalPoints + (POINTS[difficulty] || 0);
    }, 0);

    const solved = solvedProblems.length;

    const solvedBy = { easy: 0, medium: 0, hard: 0 };
    solvedProblems.forEach((problem) => {
      const key = String(problem.difficulty || "").toLowerCase();
      if (key in solvedBy) solvedBy[key] += 1;
    });

    const progress = total
      ? Math.min(100, Math.round((solved / total) * 100))
      : 0;

    return {
      total,
      easy,
      medium,
      hard,
      topics: topics.size,
      solved,
      solvedBy,
      points,
      bookmarks: userStats.bookmarks,
      progress,
    };
  }, [problems, userStats]);

  // Loading State
  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8" role="status" aria-label="Loading dashboard">
        <div className="skeleton h-56" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-28" />)}
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="skeleton h-72 lg:col-span-2" />
          <div className="skeleton h-72" />
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <AlertCircle size={26} />
        </span>
        <h2 className="mt-5 text-xl font-bold text-ink">Unable to load dashboard</h2>
        <p className="mt-2 max-w-md text-sm text-ink-3">{error}</p>
        <button
          onClick={refetch}
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand px-6 text-sm font-semibold text-white transition hover:bg-brand-hover"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 lg:px-8 lg:py-8">
      <WelcomeSection solved={stats.solved} total={stats.total} />

      <PersonalProgress stats={stats} loading={userStats.loading} />

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-3">
        <div className="space-y-5 sm:space-y-6 lg:col-span-2">
          <ContinueLearning stats={stats} />
          <ProgrammingLanguagesCard />
        </div>

        <div className="space-y-5 sm:space-y-6">
          <ProblemLibrary stats={stats} loading={userStats.loading} />
          <UpNext problems={problems} solvedIds={userStats.solvedIds} />
        </div>
      </div>

      <footer className="flex flex-col items-center justify-between gap-2 border-t border-line pt-6 text-xs text-ink-3 sm:flex-row">
        <p>© 2026 INVIANTS Code Studio</p>
        <p>Built for developers who love problem solving.</p>
      </footer>
    </div>
  );
}

export default Dashboard;
