
import { useEffect, useState, useCallback, useRef } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Play,
  Send,
  FileCode2,
  Clock3,
  Code2,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  XCircle,
  LogIn,
  RefreshCw,
  RotateCcw,
  BookOpen,
} from "lucide-react";

import { DifficultyBadge } from "../../components/ui/Badge";

import { useProblem } from "../hooks/useProblems";
import { judgeSample, submitSolution, formatJudgement } from "../services/judgeService";

import ProblemDescription from "../components/ProblemDescription";
import CodeEditor from "../components/CodeEditor";
import LanguageSelector from "../components/LanguageSelector";
import OutputConsole from "../components/OutputConsole";

import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

const languages = [
  "javascript",
  "python",
  "java",
  "cpp",
];

const fallbackCodes = {
  javascript: "// Write your JavaScript solution here",
  python: "# Write your Python solution here",
  java: "// Write your Java solution here",
  cpp: "// Write your C++ solution here",
};

function ProblemWorkspace() {
  const { slug } = useParams();
  const { problem, loading, error } = useProblem(slug);
  const { user } = useAuth();

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(fallbackCodes.javascript);

  const [activeTab, setActiveTab] = useState("description");
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [pane, setPane] = useState("problem"); // mobile only: problem | code

  const [output, setOutput] = useState(
    "Your program output will appear here."
  );

  const [status, setStatus] = useState("idle");

  const [submissions, setSubmissions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const problemId = String(problem?.id ?? slug);

  // LOAD STARTER CODE
  useEffect(() => {
    if (!problem) return;

    const starterCode = problem.starterCode?.[language];

    setCode(starterCode || fallbackCodes[language]);
    setOutput("Your program output will appear here.");
    setStatus("idle");
  }, [problem, language]);

  // LANGUAGE CHANGE
  const handleLanguageChange = (newLanguage) => {
    const normalized = String(newLanguage)
      .trim()
      .toLowerCase();

    const aliases = {
      js: "javascript",
      "c++": "cpp",
    };

    const selectedLanguage =
      aliases[normalized] || normalized;

    if (!languages.includes(selectedLanguage)) {
      console.error("Unsupported language:", newLanguage);
      return;
    }

    setLanguage(selectedLanguage);
  };

  // RESET CODE
  const handleReset = () => {
    const starterCode = problem?.starterCode?.[language];

    setCode(starterCode || fallbackCodes[language]);

    setOutput("Code has been reset to the starter template.");
    setStatus("idle");
  };

  // FETCH SUBMISSION HISTORY
  const fetchSubmissions = useCallback(async () => {
    if (!user || !problem) {
      setSubmissions([]);
      return;
    }

    setHistoryLoading(true);
    setHistoryError("");

    const { data, error } = await supabase
      .from("submissions")
      .select("id, language, status, submitted_at, code")
      .eq("user_id", user.id)
      .eq("problem_id", problemId)
      .order("submitted_at", {
        ascending: false,
      });

    if (error) {
      console.error("Submission history error:", error);
      setHistoryError("Unable to load submission history.");
      setHistoryLoading(false);
      return;
    }

    setSubmissions(data || []);
    setHistoryLoading(false);
  }, [user?.id, problemId, !!problem]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  // RUN: check the sample test only (quick feedback, nothing is saved)
  const handleRun = async () => {
    if (status === "running") return;

    if (!code.trim()) {
      setConsoleOpen(true);
      setStatus("error");
      setOutput("Please write some code first.");
      return;
    }

    try {
      setConsoleOpen(true);
      setStatus("running");
      setOutput("Compiling and running against the sample test…");

      const judgement = await judgeSample({ code, language, problem });

      setStatus(judgement.accepted ? "accepted" : "error");
      setOutput(formatJudgement(judgement));
    } catch (err) {
      console.error("Run error:", err);
      setStatus("error");
      setOutput(err.message || "Code execution failed.");
    }
  };

  // SUBMIT: judge against every test case. Only a fully correct solution is
  // "Accepted" and marks the problem as solved.
  const handleSubmit = async () => {
    if (status === "running") return;

    if (!code.trim()) {
      setConsoleOpen(true);
      setStatus("error");
      setOutput("Please write some code first.");
      return;
    }

    if (!user) {
      setConsoleOpen(true);
      setActiveTab("submissions");
      setStatus("error");
      setOutput("Please login to submit and save your solved problems.");
      return;
    }

    try {
      setConsoleOpen(true);
      setActiveTab("submissions");
      setStatus("running");
      setOutput("Submitting… running all test cases.");

      // The server judges against hidden tests, saves the verdict and marks the
      // problem solved. The browser never sees the tests or writes the result.
      const judgement = await submitSolution({
        problemId,
        language,
        code,
      });

      let message = formatJudgement(judgement);

      if (judgement.submission) {
        setSubmissions((previous) => [judgement.submission, ...previous]);
      }

      if (judgement.accepted) {
        message += "\n\n🎉 Congratulations! Problem marked as Solved.";
      }

      setStatus(judgement.accepted ? "accepted" : "error");
      setOutput(message);
    } catch (err) {
      console.error("Submission error:", err);

      setStatus("error");
      setOutput(err.message || "Submission failed.");
    }
  };

  // Ctrl/Cmd + Enter runs the code (always calls the latest handler)
  const runRef = useRef(handleRun);
  useEffect(() => {
    runRef.current = handleRun;
  });

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        runRef.current();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center" role="status">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-white/10 border-t-brand" />
        <p className="mt-4 text-sm text-ink-3">Loading problem…</p>
      </div>
    );
  }

  // PROBLEM NOT FOUND
  if (error || !problem) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center px-5 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <AlertCircle size={27} />
        </span>

        <h2 className="mt-5 text-xl font-bold text-ink">Problem not found</h2>

        <p className="mt-2 max-w-md text-sm text-ink-3">
          {error || "This problem does not exist or is not published."}
        </p>

        <Link
          to="/code-studio/problems"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-hover"
        >
          <ArrowLeft size={16} />
          Back to problems
        </Link>
      </div>
    );
  }

  const running = status === "running";

  // MAIN WORKSPACE
  return (
    <div className="flex h-[calc(100dvh-64px)] flex-col">
      {/* HEADER */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            to="/code-studio/problems"
            aria-label="Back to problems"
            className="shrink-0 rounded-lg p-2 text-ink-3 transition hover:bg-white/[0.06] hover:text-ink"
          >
            <ArrowLeft size={18} />
          </Link>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-ink sm:text-[15px]">
              {problem.title}
            </h1>
            <div className="mt-0.5 hidden items-center gap-2 sm:flex">
              <DifficultyBadge difficulty={problem.difficulty} className="!px-2 !py-0.5 !text-[10px]" />
              <span className="truncate text-xs text-ink-3">{problem.topic}</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={handleRun}
            disabled={running}
            title="Run (Ctrl + Enter)"
            className="flex h-9 items-center gap-2 rounded-lg border border-line-strong px-3.5 text-xs font-semibold text-ink transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running ? <LoaderCircle size={14} className="animate-spin" /> : <Play size={14} />}
            <span className="hidden sm:inline">{running ? "Running…" : "Run"}</span>
          </button>

          <button
            onClick={handleSubmit}
            disabled={running}
            className="flex h-9 items-center gap-2 rounded-lg bg-brand px-4 text-xs font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running ? <LoaderCircle size={14} className="animate-spin" /> : <Send size={14} />}
            {running ? "Submitting…" : "Submit"}
          </button>
        </div>
      </header>

      {/* MOBILE PANE SWITCH */}
      <div className="flex shrink-0 border-b border-line bg-surface lg:hidden" role="tablist" aria-label="Workspace view">
        {[
          { id: "problem", label: "Problem", icon: BookOpen },
          { id: "code", label: "Code", icon: Code2 },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={pane === id}
            onClick={() => setPane(id)}
            className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-sm font-semibold transition ${
              pane === id ? "border-brand text-ink" : "border-transparent text-ink-3"
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {/* PANES */}
      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        {/* PROBLEM / SUBMISSIONS */}
        <section className={`${pane === "problem" ? "flex" : "hidden"} min-h-0 flex-col border-r border-line bg-surface lg:flex`}>
          <div className="flex shrink-0 items-center gap-1 border-b border-line px-3" role="tablist">
            {[
              { id: "description", label: "Description", icon: FileCode2 },
              { id: "submissions", label: "Submissions", icon: Clock3, count: user ? submissions.length : 0 },
            ].map(({ id, label, icon: Icon, count }) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 border-b-2 px-3 py-3.5 text-[13px] font-semibold transition ${
                  activeTab === id
                    ? "border-brand text-ink"
                    : "border-transparent text-ink-3 hover:text-ink"
                }`}
              >
                <Icon size={15} />
                {label}
                {count > 0 && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-ink-2">
                    {count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {activeTab === "description" ? (
              <ProblemDescription problem={problem} />
            ) : (
              <div className="p-5">
                {!user ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-ink-3">
                      <LogIn size={25} />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">Login required</h3>
                    <p className="mt-2 max-w-xs text-sm text-ink-3">
                      Log in to save and view your submission history.
                    </p>
                    <Link
                      to="/code-studio/login"
                      className="mt-5 inline-flex h-10 items-center rounded-lg bg-brand px-5 text-xs font-bold text-white transition hover:bg-brand-hover"
                    >
                      Log in to continue
                    </Link>
                  </div>
                ) : historyLoading ? (
                  <div className="space-y-3" role="status" aria-label="Loading submissions">
                    {[0, 1, 2].map((i) => <div key={i} className="skeleton h-20" />)}
                  </div>
                ) : historyError && submissions.length === 0 ? (
                  <div className="py-12 text-center">
                    <AlertCircle size={30} className="mx-auto text-danger" />
                    <p className="mt-3 text-sm text-danger">{historyError}</p>
                    <button
                      onClick={fetchSubmissions}
                      className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-ink-2 hover:text-ink"
                    >
                      <RefreshCw size={13} /> Try again
                    </button>
                  </div>
                ) : submissions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-ink-3">
                      <FileCode2 size={25} />
                    </span>
                    <h3 className="mt-4 font-semibold text-ink">No submissions yet</h3>
                    <p className="mt-2 max-w-xs text-sm text-ink-3">
                      Submit your code to create your first submission record.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {historyError && (
                      <p className="rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">{historyError}</p>
                    )}

                    {submissions.map((submission) => {
                      const accepted = submission.status === "Accepted";

                      return (
                        <div key={submission.id} className="rounded-xl border border-line bg-surface-2 p-4 transition hover:border-line-strong">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${accepted ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
                                {accepted ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                              </span>
                              <div>
                                <p className="text-sm font-bold text-ink">{submission.language.toUpperCase()}</p>
                                <p className="mt-0.5 text-[11px] text-ink-3">
                                  {new Date(submission.submitted_at).toLocaleString()}
                                </p>
                              </div>
                            </div>

                            <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${accepted ? "bg-success/10 text-success" : "bg-danger/10 text-danger"}`}>
                              {submission.status}
                            </span>
                          </div>

                          <details className="mt-3">
                            <summary className="cursor-pointer text-xs font-semibold text-ink-3 transition hover:text-ink">
                              View submitted code
                            </summary>
                            <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-line bg-canvas p-4 font-mono text-xs leading-6 text-emerald-300">
                              {submission.code}
                            </pre>
                          </details>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* CODE EDITOR */}
        <section className={`${pane === "code" ? "flex" : "hidden"} min-h-0 flex-col bg-[#101011] lg:flex`}>
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-3 py-2 sm:px-4">
            <div className="flex items-center gap-2 text-sm text-ink-2">
              <Code2 size={16} className="text-brand" />
              <span className="font-medium">Code</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                title="Reset to starter code"
                aria-label="Reset to starter code"
                className="rounded-lg p-2 text-ink-3 transition hover:bg-white/10 hover:text-ink"
              >
                <RotateCcw size={15} />
              </button>

              <LanguageSelector language={language} setLanguage={handleLanguageChange} />
            </div>
          </div>

          <div className="min-h-0 flex-1">
            <CodeEditor code={code} setCode={setCode} language={language} />
          </div>

          <OutputConsole
            output={output}
            status={status}
            isOpen={consoleOpen}
            setIsOpen={setConsoleOpen}
          />
        </section>
      </div>
    </div>
  );
}

export default ProblemWorkspace;
