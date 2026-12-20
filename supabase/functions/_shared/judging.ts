// ---------------------------------------------------------------------------
// SHARED JUDGING CORE
// Used by the Edge Function (real judging), the app (the "Run" button on the
// public sample) and the local demo emulation. One implementation = the same
// rules everywhere. Pure TypeScript: no Deno / browser / Node APIs.
// ---------------------------------------------------------------------------

export interface TestCase {
  input: string;
  output: string;
  /** Hidden tests never reveal their input / expected output to the user. */
  hidden: boolean;
}

export interface RunResult {
  output: string;
  error: string;
  statusId: number;
  status?: string;
  time?: string | number | null;
  memory?: number | null;
  /** Set by the offline demo fallback only. */
  simulated?: boolean;
}

export type TestRunner = (test: TestCase) => Promise<RunResult>;

export interface Failure {
  index: number;
  hidden: boolean;
  verdict: string;
  error?: string;
  // Only present for visible (sample) tests:
  input?: string;
  expected?: string;
  actual?: string;
}

export interface Judgement {
  verdict: string;
  accepted: boolean;
  passed: number;
  total: number;
  failure: Failure | null;
  time: number;
  memory: number;
  simulated: boolean;
}

// ---- output comparison ------------------------------------------------------

const tokens = (text: unknown): string[] =>
  String(text ?? "").trim().split(/\s+/).filter(Boolean);

const tokenEqual = (a: string, b: string): boolean => {
  if (a === b) return true;

  // Numbers: tolerate formatting (2 vs 2.0) and tiny floating point error
  const x = Number(a);
  const y = Number(b);
  if (Number.isFinite(x) && Number.isFinite(y)) {
    return Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x), Math.abs(y));
  }

  // true / True / TRUE are the same answer (Python prints "True")
  const la = a.toLowerCase();
  const lb = b.toLowerCase();
  return (la === "true" || la === "false") && la === lb;
};

/** Whitespace-insensitive, token-by-token comparison. */
export function outputsMatch(actual: unknown, expected: unknown): boolean {
  const a = tokens(actual);
  const e = tokens(expected);
  return a.length === e.length && a.every((token, i) => tokenEqual(token, e[i]));
}

// Judge0 status ids: 3 ok, 5 TLE, 6 compile error, 7-12 runtime errors, 13/14 internal
export function verdictFromStatus(statusId: number): string | null {
  if (statusId === 5) return "Time Limit Exceeded";
  if (statusId === 6) return "Compilation Error";
  if (statusId > 3) return "Runtime Error";
  return null;
}

// ---- judging ----------------------------------------------------------------

/** Run every test and compare real output. Accepted only if ALL tests pass. */
export async function judgeTests(
  tests: TestCase[],
  run: TestRunner,
): Promise<Judgement> {
  const results = await Promise.all(
    tests.map(async (test) => ({ test, result: await run(test) })),
  );

  let passed = 0;
  let failure: Failure | null = null;
  let time = 0;
  let memory = 0;
  let simulated = false;

  results.forEach(({ test, result }, i) => {
    time = Math.max(time, Number(result.time) || 0);
    memory = Math.max(memory, Number(result.memory) || 0);
    simulated = simulated || !!result.simulated;

    const failedVerdict = verdictFromStatus(result.statusId);

    if (!failedVerdict && outputsMatch(result.output, test.output)) {
      passed += 1;
      return;
    }

    if (failure) return;

    failure = {
      index: i + 1,
      hidden: test.hidden,
      verdict: failedVerdict ?? "Wrong Answer",
      error: result.error || undefined,
      ...(test.hidden
        ? {}
        : { input: test.input, expected: test.output, actual: result.output }),
    };
  });

  const f = failure as Failure | null;

  return {
    verdict: f ? f.verdict : "Accepted",
    accepted: !f,
    passed,
    total: results.length,
    failure: f,
    time,
    memory,
    simulated,
  };
}
