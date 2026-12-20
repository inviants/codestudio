import { DEMO_MODE } from "../../lib/supabase";
import { createJudge0Runner } from "../../../supabase/functions/_shared/judge0.ts";

// Used by the "Run" button (public sample test only). Real verdicts for
// "Submit" are produced on the server by the judge-submission Edge Function.
const runOnJudge0 = createJudge0Runner({ baseUrl: "https://ce.judge0.com" });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// In local demo mode the public Judge0 instance may be unreachable (offline,
// rate-limited). Fall back to a simulated result so the UI can still be explored.
export async function executeCode({ expectedOutput, ...args }) {
  try {
    return await runOnJudge0(args);
  } catch (error) {
    if (!DEMO_MODE) throw error;

    await sleep(900);

    // Offline demo: pretend the program printed the expected answer.
    return {
      output: expectedOutput ?? "",
      error: "",
      status: "Accepted",
      statusId: 3,
      time: "0.012",
      memory: 3200,
      simulated: true,
    };
  }
}
