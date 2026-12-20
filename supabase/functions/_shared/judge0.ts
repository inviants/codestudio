// Judge0 client shared by the Edge Function and the app (Run button).
import type { RunResult } from "./judging.ts";

export const LANGUAGE_IDS: Record<string, number> = {
  javascript: 63,
  python: 71,
  java: 62,
  cpp: 54,
};

const LANGUAGE_ALIASES: Record<string, string> = { js: "javascript", "c++": "cpp" };

export interface Judge0Config {
  baseUrl: string;
  /** Extra headers, e.g. { "X-Auth-Token": "..." } for a protected instance. */
  headers?: Record<string, string>;
  fetchFn?: typeof fetch;
  pollIntervalMs?: number;
  maxPolls?: number;
}

export interface RunArgs {
  code: string;
  language: string;
  input?: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createJudge0Runner(config: Judge0Config) {
  const doFetch = config.fetchFn ?? fetch;
  const pollMs = config.pollIntervalMs ?? 1000;
  const maxPolls = config.maxPolls ?? 30;
  const headers = { "Content-Type": "application/json", ...config.headers };

  return async function run({ code, language, input = "" }: RunArgs): Promise<RunResult> {
    const normalized = String(language).trim().toLowerCase();
    const selected = LANGUAGE_ALIASES[normalized] || normalized;
    const languageId = LANGUAGE_IDS[selected];

    if (!languageId) throw new Error(`Unsupported language: ${language}`);
    if (!code?.trim()) throw new Error("Please write some code first.");

    const created = await doFetch(
      `${config.baseUrl}/submissions?base64_encoded=false&wait=false`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          source_code: code,
          language_id: languageId,
          stdin: input,
          cpu_time_limit: 5,
          wall_time_limit: 10,
          memory_limit: 128000,
        }),
      },
    );

    const submission = await created.json();

    if (!created.ok || !submission.token) {
      throw new Error(
        submission.message || submission.error || "Unable to create submission.",
      );
    }

    for (let attempt = 0; attempt < maxPolls; attempt++) {
      await sleep(pollMs);

      const response = await doFetch(
        `${config.baseUrl}/submissions/${submission.token}?base64_encoded=false`,
        { headers },
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || result.error || "Unable to fetch execution result.");
      }

      const statusId = result.status?.id;

      // 1 = In Queue, 2 = Processing
      if (statusId > 2) {
        return {
          output: result.stdout || "",
          error: result.compile_output || result.stderr || result.message || "",
          status: result.status?.description || "Unknown",
          statusId,
          time: result.time,
          memory: result.memory,
        };
      }
    }

    throw new Error("Execution timed out. Please try again.");
  };
}
