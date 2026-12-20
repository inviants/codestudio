// ---------------------------------------------------------------------------
// SUBMISSION PIPELINE (server side)
//   validate -> rate limit -> load PRIVATE tests -> judge -> save verdict
// Dependencies are injected so the same code runs in the Edge Function, in the
// local demo emulation and in unit tests.
// ---------------------------------------------------------------------------
import { judgeTests } from "./judging.ts";
import type { Judgement, RunResult, TestCase } from "./judging.ts";

export const LANGUAGES = ["javascript", "python", "java", "cpp"];
export const LIMITS = {
  maxCodeChars: 64_000,
  maxProblemIdChars: 200,
  submissionsPerMinute: 10,
};

export interface SavedSubmission {
  id: string;
  language: string;
  status: string;
  submitted_at: string;
  code: string;
}

export interface SubmitDeps {
  /** Tests for a problem. Must come from a store users cannot read. */
  getTests(problemId: string): Promise<TestCase[]>;
  /** How many submissions this user made since `sinceIso` (rate limiting). */
  countRecent(userId: string, sinceIso: string): Promise<number>;
  run(args: { code: string; language: string; input: string; expectedOutput: string }): Promise<RunResult>;
  saveSubmission(row: {
    user_id: string;
    problem_id: string;
    language: string;
    code: string;
    status: string;
  }): Promise<SavedSubmission>;
  markSolved(userId: string, problemId: string): Promise<void>;
  now?: () => number;
}

export interface SubmitResult {
  status: number;
  body: Record<string, unknown>;
}

const fail = (status: number, error: string): SubmitResult => ({ status, body: { error } });

export async function processSubmission(
  deps: SubmitDeps,
  userId: string,
  input: unknown,
): Promise<SubmitResult> {
  const body = (input ?? {}) as Record<string, unknown>;
  const problemId = typeof body.problem_id === "string" ? body.problem_id.trim() : "";
  const language = typeof body.language === "string" ? body.language.trim().toLowerCase() : "";
  const code = typeof body.code === "string" ? body.code : "";

  // 1. Validate
  if (!problemId || problemId.length > LIMITS.maxProblemIdChars) return fail(400, "Invalid problem.");
  if (!LANGUAGES.includes(language)) return fail(400, "Unsupported language.");
  if (!code.trim()) return fail(400, "Please write some code first.");
  if (code.length > LIMITS.maxCodeChars) return fail(413, "Code is too long.");

  // 2. Rate limit (the code runner is a shared, limited resource)
  const now = (deps.now ?? Date.now)();
  const recent = await deps.countRecent(userId, new Date(now - 60_000).toISOString());
  if (recent >= LIMITS.submissionsPerMinute) {
    return fail(429, "You are submitting too fast. Please wait a minute and try again.");
  }

  // 3. Tests are loaded here, on the server. They are never sent to the browser.
  const tests = await deps.getTests(problemId);

  if (tests.length === 0) {
    return {
      status: 200,
      body: {
        success: true,
        verdict: "Not Judged",
        accepted: false,
        message:
          "This problem has no tests configured, so it cannot be verified. Ask the admin to add test cases.",
      },
    };
  }

  // 4. Judge
  const judgement: Judgement = await judgeTests(tests, (test) =>
    deps.run({ code, language, input: test.input, expectedOutput: test.output })
  );

  // 5. Record the verdict. Only the server can write submissions / solved status.
  const submission = await deps.saveSubmission({
    user_id: userId,
    problem_id: problemId,
    language,
    code,
    status: judgement.verdict,
  });

  if (judgement.accepted) await deps.markSolved(userId, problemId);

  return {
    status: 200,
    body: {
      success: true,
      ...judgement,
      sampleOnly: tests.length === 1,
      submission,
    },
  };
}
