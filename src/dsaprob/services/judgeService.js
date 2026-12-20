// ---------------------------------------------------------------------------
// CLIENT SIDE OF JUDGING
//  * Run    -> checks the PUBLIC sample test in the browser (quick feedback, nothing saved).
//  * Submit -> sends only { problem_id, language, code } to the `judge-submission`
//              Edge Function. Hidden tests and the verdict live on the server;
//              the browser cannot read the tests or write a verdict itself.
// Comparison rules are shared with the server (supabase/functions/_shared/judging.ts).
// ---------------------------------------------------------------------------

import { supabase } from "../../lib/supabase";
import { judgeTests } from "../../../supabase/functions/_shared/judging.ts";
import { executeCode } from "./judge0Service";

/** Run the code against the public sample test only. */
export async function judgeSample({ code, language, problem }) {
  if (!problem?.sampleOutput?.trim()) {
    return {
      verdict: "Not Judged",
      accepted: false,
      message: "This problem has no sample output, so there is nothing to check against.",
    };
  }

  const sample = {
    input: problem.sampleInput || "",
    output: problem.sampleOutput,
    hidden: false,
  };

  const judgement = await judgeTests([sample], (test) =>
    executeCode({ code, language, input: test.input, expectedOutput: test.output })
  );

  return { ...judgement, mode: "run" };
}

// Edge Function errors arrive as an HTTP error whose body holds a message.
async function errorMessage(error) {
  try {
    const body = await error.context?.json?.();
    if (body?.error) return body.error;
  } catch {
    /* fall through */
  }
  return error.message || "Submission failed.";
}

/** Submit for real judging. Returns the server's verdict + the saved submission. */
export async function submitSolution({ problemId, language, code }) {
  const { data, error } = await supabase.functions.invoke("judge-submission", {
    body: { problem_id: problemId, language, code },
  });

  if (error) throw new Error(await errorMessage(error));
  if (!data?.success) throw new Error(data?.error || "Submission failed.");

  return { ...data, mode: "submit" };
}

export function formatJudgement(j) {
  if (j.verdict === "Not Judged") return j.message;

  const lines = [];

  if (j.mode === "run") {
    lines.push(j.accepted ? "✔ Sample test passed." : `✘ ${j.verdict} on the sample test.`);
  } else {
    lines.push(
      j.accepted
        ? `✔ Accepted — all ${j.total} test case${j.total === 1 ? "" : "s"} passed.`
        : `✘ ${j.verdict} — passed ${j.passed} of ${j.total} test cases.`
    );
  }

  const f = j.failure;

  if (f) {
    lines.push("");
    lines.push(f.hidden ? `Failed on hidden test #${f.index}.` : "Failed on the sample test.");

    if (f.error) lines.push("", f.error.trim());

    if (!f.hidden) {
      lines.push("", "Input:", (f.input || "").trim() || "(empty)");
      lines.push("", "Expected output:", (f.expected || "").trim());
      lines.push("", "Your output:", (f.actual || "").trim() || "(no output)");
    } else if (f.verdict === "Wrong Answer") {
      lines.push("The input and expected output of hidden tests are not shown.");
    }
  }

  lines.push("");
  if (j.simulated) lines.push("⚠ Code runner unreachable — this verdict is SIMULATED (demo mode).");
  if (j.sampleOnly && j.accepted)
    lines.push("Note: only the sample test is configured for this problem, so the check is limited.");
  if (j.time) lines.push(`Time: ${j.time}s`);
  if (j.memory) lines.push(`Memory: ${j.memory} KB`);

  return lines.join("\n").trim();
}
