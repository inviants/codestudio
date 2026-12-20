import { useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/ui/PageHeader";
import {
  FileCode2,
  Search,
  CheckCircle2,
  XCircle,
  Clock3,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import { useProblems } from "../hooks/useProblems";

function formatDate(date) {
  if (!date) return "--";

  const submittedDate = new Date(date);

  if (Number.isNaN(submittedDate.getTime())) return "--";

  const now = new Date();
  const diff = now.getTime() - submittedDate.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hours ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return submittedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Submissions() {
  const { user } = useAuth();
  const { problems = [], loading: problemsLoading } = useProblems();

  const [submissions, setSubmissions] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = user?.id ?? null;

  // Fetch logged-in user's submissions
  useEffect(() => {
    let active = true;
    let channel = null;

    async function fetchSubmissions() {
      if (!userId) {
        setSubmissions([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const { data, error } = await supabase
          .from("submissions")
          .select("id, problem_id, language, status, submitted_at")
          .eq("user_id", userId)
          .order("submitted_at", { ascending: false });

        if (error) throw error;

        if (active) {
          setSubmissions(data || []);
        }
      } catch (err) {
        console.error("Submissions fetch error:", err);

        if (active) {
          setError(err.message || "Unable to load submissions.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchSubmissions();

    // Refresh history when a new submission is added
    if (userId) {
      channel = supabase
        .channel(`user-submissions-${userId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "submissions",
            filter: `user_id=eq.${userId}`,
          },
          () => {
            fetchSubmissions();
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

  // Map problem IDs to problem names
  const problemMap = useMemo(() => {
    const map = new Map();

    problems.filter(Boolean).forEach((problem) => {
      if (problem.id != null) {
        map.set(String(problem.id), problem);
      }

      if (problem.slug) {
        map.set(String(problem.slug), problem);
      }
    });

    return map;
  }, [problems]);

  // Add problem details to submissions
  const enrichedSubmissions = useMemo(() => {
    return submissions.map((submission) => {
      const problem = problemMap.get(
        String(submission.problem_id)
      );

      return {
        ...submission,
        problem: problem?.title || problem?.name || "Unknown Problem",
        status: String(submission.status || "Unknown").trim(),
        language: submission.language || "--",
      };
    });
  }, [submissions, problemMap]);

  // Search and filter
  const filteredSubmissions = useMemo(() => {
    return enrichedSubmissions.filter((submission) => {
      const matchesSearch = submission.problem
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        submission.status.toLowerCase() === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [enrichedSubmissions, search, filter]);

  // Statistics
  const totalSubmissions = submissions.length;

  const acceptedCount = submissions.filter(
    (item) =>
      String(item.status || "").trim().toLowerCase() === "accepted"
  ).length;

  const successRate = totalSubmissions
    ? Math.round((acceptedCount / totalSubmissions) * 100)
    : 0;

  const isLoading = loading || problemsLoading;

  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center ">
        <LoaderCircle
          size={32}
          className="animate-spin text-gray-500"
        />

        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          Loading your submissions...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f8fafc] px-5 text-center dark:bg-[#111111]">
        <AlertCircle size={35} className="text-red-500" />

        <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
          Unable to load submissions
        </h2>

        <p className="mt-2 max-w-md text-sm text-gray-500">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <PageHeader
          eyebrow="History"
          title="My"
          highlight="submissions"
          description="Review your previous attempts and track your coding progress."
        />

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#191919]">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10">
              <FileCode2 size={20} />
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Submissions
            </p>

            <h2 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">
              {totalSubmissions}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#191919]">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
              <CheckCircle2 size={20} />
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Accepted
            </p>

            <h2 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">
              {acceptedCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-[#191919]">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/10">
              <Clock3 size={20} />
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Success Rate
            </p>

            <h2 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">
              {successRate}%
            </h2>
          </div>

        </div>

        {/* Submission Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#191919]">

          {/* Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 dark:border-white/10 sm:flex-row sm:items-center">

            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">
                Submission History
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Your recent coding attempts
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search problem..."
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-gray-400 dark:border-white/10 dark:bg-[#111111] dark:text-white sm:w-52"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none dark:border-white/10 dark:bg-[#111111] dark:text-white"
              >
                <option value="All">All Status</option>
                <option value="Accepted">Accepted</option>
                <option value="Wrong Answer">Wrong Answer</option>
                <option value="Compilation Error">Compilation Error</option>
                <option value="Time Limit Exceeded">Time Limit Exceeded</option>
                <option value="Runtime Error">Runtime Error</option>
              </select>

            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-400 dark:bg-white/5">
                <tr>
                  <th className="px-6 py-4">Problem</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Language</th>
                  <th className="px-6 py-4">Submitted</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-white/10">

                {filteredSubmissions.map((submission) => {
                  const accepted =
                    submission.status.toLowerCase() === "accepted";

                  return (
                    <tr
                      key={submission.id}
                      className="transition hover:bg-gray-50 dark:hover:bg-white/5"
                    >

                      <td className="px-6 py-5">
                        <span className="text-sm font-semibold text-gray-800 dark:text-white">
                          {submission.problem}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            accepted
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                              : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                          }`}
                        >
                          {accepted ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <XCircle size={13} />
                          )}

                          {submission.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-600 dark:text-gray-300">
                        {submission.language}
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-400">
                        {formatDate(submission.submitted_at)}
                      </td>

                    </tr>
                  );
                })}

              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {filteredSubmissions.length === 0 && (
            <div className="py-16 text-center">
              <Search
                size={28}
                className="mx-auto text-gray-300"
              />

              <p className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-200">
                No submissions found
              </p>

              <p className="mt-1 text-xs text-gray-400">
                {submissions.length === 0
                  ? "Your submitted solutions will appear here."
                  : "Try another search or filter."}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-400 dark:border-white/10">
            Showing {filteredSubmissions.length} of {totalSubmissions} submissions
          </div>

        </div>

      </div>
    </div>
  );
}

export default Submissions;