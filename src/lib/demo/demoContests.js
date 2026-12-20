import { DEMO_USER_ID } from "./demoData";

// Sample contests for local demo mode. Times are relative to "now" so the page
// always shows a live contest, upcoming ones and past ones.
const MIN = 60000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

// Times are anchored to a 2-hour boundary (not "now") so a contest's window
// stays fixed while you explore, instead of sliding on every page load.
const anchor = () => Math.floor(Date.now() / (2 * HOUR)) * 2 * HOUR;

const make = (n, slug, title, description, startOffset, durationMs, problems, participants) => {
  const start = anchor() + startOffset;
  return {
    id: `demo-contest-${n}`,
    slug,
    title,
    description,
    rules:
      "Solve as many problems as you can. Each problem is worth points by difficulty (Easy 10, Medium 20, Hard 40). Ties are broken by earliest submission. Plagiarism leads to disqualification.",
    start_time: new Date(start).toISOString(),
    end_time: new Date(start + durationMs).toISOString(),
    problem_slugs: problems,
    participants,
  };
};

export function buildDemoContests() {
  return [
    make(1, "weekly-contest-42", "Weekly Contest 42",
      "Warm up your week with four problems covering arrays, strings and binary search.",
      -10 * MIN, 3 * HOUR,
      ["two-sum", "reverse-a-string", "binary-search", "maximum-subarray"], 214),
    make(2, "biweekly-contest-21", "Biweekly Contest 21",
      "Trees, graphs and dynamic programming. Bring your best data-structure toolkit.",
      2 * DAY + 3 * HOUR, 90 * MIN,
      ["lowest-common-ancestor", "number-of-islands", "longest-increasing-subsequence"], 96),
    make(3, "campus-code-sprint", "Campus Code Sprint",
      "A fast 60-minute sprint for first and second-year students.",
      6 * DAY, 60 * MIN,
      ["valid-parentheses", "reverse-linked-list", "merge-intervals"], 41),
    make(4, "hard-mode-hackathon", "Hard Mode Showdown",
      "Only the hardest problems. Expect to think. Expect to be humbled.",
      12 * DAY, 3 * HOUR,
      ["trapping-rain-water", "median-of-two-sorted-arrays", "word-ladder"], 23),
    make(5, "weekly-contest-41", "Weekly Contest 41",
      "Last week's contest. Practise the problems any time.",
      -7 * DAY, 2 * HOUR,
      ["two-sum", "valid-parentheses", "merge-intervals", "number-of-islands"], 188),
    make(6, "biweekly-contest-20", "Biweekly Contest 20",
      "Dynamic programming special.",
      -14 * DAY, 90 * MIN,
      ["maximum-subarray", "longest-increasing-subsequence"], 131),
  ];
}

// ---- Rival submissions (so the standings table has someone to race) ---------

// Small deterministic hash -> [0, 1)
const rand = (...parts) => {
  let h = 2166136261;
  for (const ch of parts.join("|")) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
};

// Rivals solve problems at fixed fractions of the contest duration, so results
// are stable across reloads. Only submissions that are already "in the past"
// are generated, which makes a live contest fill up as time passes.
export function buildDemoRivalSubmissions(contest, profiles) {
  const start = new Date(contest.start_time).getTime();
  const end = new Date(contest.end_time).getTime();
  const now = Date.now();
  const rows = [];

  profiles
    .filter((p) => p.id !== DEMO_USER_ID)
    .forEach((profile, rivalIndex) => {
      const skill = 0.9 - rivalIndex * 0.13; // rival 0 is strongest

      contest.problem_slugs.forEach((slug, problemIndex) => {
        if (rand(contest.id, profile.id, slug, "solve") > skill - problemIndex * 0.08) return;

        const wrong = Math.floor(rand(contest.id, profile.id, slug, "wrong") * 3);
        const solveFrac = 0.12 + rand(contest.id, profile.id, slug, "t") * 0.8;

        for (let i = 0; i <= wrong; i++) {
          const frac = Math.max(0.02, solveFrac - (wrong - i) * 0.02);
          const t = start + frac * (end - start);
          if (t > now) continue;
          rows.push({
            user_id: profile.id,
            problem_id: slug,
            status: i === wrong ? "Accepted" : "Wrong Answer",
            submitted_at: new Date(t).toISOString(),
          });
        }
      });
    });

  return rows;
}
