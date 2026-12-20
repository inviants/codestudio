import { supabase, DEMO_MODE } from "../../lib/supabase";
import { buildDemoContests, buildDemoRivalSubmissions } from "../../lib/demo/demoContests";

// Contest status is derived from the clock, never stored.
export const getStatus = (contest, now = Date.now()) => {
  if (now < new Date(contest.start_time).getTime()) return "upcoming";
  if (now < new Date(contest.end_time).getTime()) return "live";
  return "past";
};

export const durationMinutes = (contest) =>
  Math.round(
    (new Date(contest.end_time) - new Date(contest.start_time)) / 60000
  );

export const formatDuration = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h}h`, m && `${m}m`].filter(Boolean).join(" ") || "0m";
};

export const formatStart = (iso) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));

export async function getContests() {
  if (DEMO_MODE) return buildDemoContests();

  const { data, error } = await supabase
    .from("contests")
    .select("*")
    .order("start_time", { ascending: true });

  if (error) throw error;

  // Participant counts are optional: older setups may not have the RPC yet.
  const { data: counts } = await supabase.rpc("contest_participant_counts");
  const byContest = new Map((counts || []).map((c) => [c.contest_id, Number(c.participants)]));

  return (data || []).map((contest) => ({
    ...contest,
    problem_slugs: contest.problem_slugs || [],
    participants: byContest.get(contest.id) ?? 0,
  }));
}

export async function getRegisteredIds(userId) {
  if (!userId) return new Set();

  const { data, error } = await supabase
    .from("contest_registrations")
    .select("contest_id")
    .eq("user_id", userId);

  if (error) throw error;

  return new Set((data || []).map((row) => String(row.contest_id)));
}

export async function setRegistration({ userId, contestId, register }) {
  const result = register
    ? await supabase
        .from("contest_registrations")
        .insert({ user_id: userId, contest_id: contestId })
    : await supabase
        .from("contest_registrations")
        .delete()
        .eq("user_id", userId)
        .eq("contest_id", contestId);

  if (result.error) throw result.error;
}

// Raw data needed to build a contest's standings.
// Real mode: server-side RPC returns only qualifying submissions (see supabase/contests.sql).
export async function getStandingsData(contest) {
  const profilesResult = await supabase.from("profiles").select("id, username, full_name");
  if (profilesResult.error) throw profilesResult.error;
  const profiles = profilesResult.data || [];

  if (DEMO_MODE) {
    // Real (local) submissions made in the window + generated rivals
    const own = await supabase.from("submissions").select("user_id, problem_id, status, submitted_at");
    const registered = await supabase.from("contest_registrations").select("user_id, contest_id");

    const registeredUsers = new Set(
      (registered.data || [])
        .filter((r) => String(r.contest_id) === String(contest.id))
        .map((r) => String(r.user_id))
    );

    const mine = (own.data || []).filter((s) => registeredUsers.has(String(s.user_id)));
    const rivals = buildDemoRivalSubmissions(contest, profiles);

    return { profiles, submissions: [...rivals, ...mine] };
  }

  const { data, error } = await supabase.rpc("contest_submissions", {
    p_contest_id: contest.id,
  });
  if (error) throw error;

  return { profiles, submissions: data || [] };
}
