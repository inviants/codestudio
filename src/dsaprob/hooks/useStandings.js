import { useMemo, useRef, useState, useEffect } from "react";
import { getStandingsData } from "../services/contestService";
import { computeStandings } from "../services/contestScoring";

// Standings for one contest. Refreshes every 30s while the contest is live.
export function useStandings(contest, problems, { enabled, live }) {
  const [data, setData] = useState({ submissions: [], profiles: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Keep the latest contest object without re-running the effect on every render
  const contestRef = useRef(contest);
  useEffect(() => {
    contestRef.current = contest;
  });

  const contestId = contest?.id;

  useEffect(() => {
    if (!enabled || !contestId) return;

    let active = true;

    const run = async () => {
      try {
        const next = await getStandingsData(contestRef.current);
        if (active) {
          setData(next);
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load standings.");
      } finally {
        if (active) setLoading(false);
      }
    };

    run();
    const id = live ? setInterval(run, 30000) : null;

    return () => {
      active = false;
      if (id) clearInterval(id);
    };
  }, [enabled, live, contestId]);

  const standings = useMemo(
    () =>
      contest && enabled
        ? computeStandings({ contest, problems, submissions: data.submissions, profiles: data.profiles })
        : [],
    [contest, problems, data, enabled]
  );

  return { standings, loading, error };
}
