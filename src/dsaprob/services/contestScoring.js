// ---------------------------------------------------------------------------
// CONTEST SCORING (ICPC-style, pure functions - easy to unit test)
//
//  * A problem is worth points by difficulty: Easy 10, Medium 20, Hard 40.
//  * Only the FIRST accepted submission per problem counts.
//  * Only submissions made inside [start_time, end_time] count.
//  * Rank = most points first; ties are broken by the lowest "penalty time".
//  * Penalty time = for each solved problem, minutes from contest start to the
//    accepted submission + 5 minutes for every wrong attempt before it.
//    (Wrong attempts on unsolved problems cost nothing.)
// ---------------------------------------------------------------------------

export const POINTS = { easy: 10, medium: 20, hard: 40 };
export const WRONG_ATTEMPT_PENALTY_MIN = 5;

export const pointsFor = (problem) =>
  POINTS[String(problem?.difficulty || "").toLowerCase()] ?? 10;

const isAccepted = (status) =>
  String(status || "").trim().toLowerCase() === "accepted";

export function computeStandings({ contest, problems = [], submissions = [], profiles = [] }) {
  const start = new Date(contest.start_time).getTime();
  const end = new Date(contest.end_time).getTime();
  const slugs = new Set(contest.problem_slugs);
  const problemBySlug = new Map(problems.map((p) => [p.slug, p]));
  const profileById = new Map(profiles.map((p) => [String(p.id), p]));

  const inWindow = submissions
    .filter((s) => {
      const t = new Date(s.submitted_at).getTime();
      return slugs.has(String(s.problem_id)) && t >= start && t <= end;
    })
    .sort((a, b) => new Date(a.submitted_at) - new Date(b.submitted_at));

  const users = new Map();

  for (const s of inWindow) {
    const uid = String(s.user_id);
    const slug = String(s.problem_id);

    if (!users.has(uid)) users.set(uid, { userId: uid, problems: {} });
    const row = users.get(uid);

    const cell = (row.problems[slug] ||= { solved: false, wrong: 0, at: null });
    if (cell.solved) continue; // later submissions after the first AC are ignored

    if (isAccepted(s.status)) {
      cell.solved = true;
      cell.at = s.submitted_at;
    } else {
      cell.wrong += 1;
    }
  }

  const rows = [...users.values()].map((row) => {
    let points = 0;
    let solved = 0;
    let penalty = 0;
    let lastSolve = 0;

    for (const [slug, cell] of Object.entries(row.problems)) {
      if (!cell.solved) continue;
      const t = new Date(cell.at).getTime();
      points += pointsFor(problemBySlug.get(slug));
      solved += 1;
      penalty += Math.floor((t - start) / 60000) + cell.wrong * WRONG_ATTEMPT_PENALTY_MIN;
      lastSolve = Math.max(lastSolve, t);
    }

    const profile = profileById.get(row.userId);

    return {
      ...row,
      points,
      solved,
      penalty,
      lastSolve,
      name: profile?.full_name || profile?.username || "Anonymous",
      username: profile?.username ? `@${profile.username}` : "",
    };
  });

  rows.sort(
    (a, b) =>
      b.points - a.points ||
      a.penalty - b.penalty ||
      a.lastSolve - b.lastSolve
  );

  // Equal points AND penalty share a rank
  let rank = 0;
  return rows.map((row, i) => {
    const prev = rows[i - 1];
    if (!prev || prev.points !== row.points || prev.penalty !== row.penalty) rank = i + 1;
    return { ...row, rank };
  });
}
