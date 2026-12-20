import { useCallback, useEffect, useState } from "react";
import { getProblems, getProblemBySlug } from "../services/problemService";

export function useProblems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProblems = useCallback(async (force = false) => {
    try {
      setLoading(true);
      setError("");

      const data = await getProblems({ force });

      setProblems(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProblems();
  }, [fetchProblems]);

  return {
    problems,
    loading,
    error,
    refetch: () => fetchProblems(true),
  };
}

// Hook for fetching a single problem
export function useProblem(slug) {
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProblem = useCallback(async () => {
    if (!slug) {
      setProblem(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getProblemBySlug(slug);

      if (!data) {
        throw new Error("Problem not found.");
      }

      setProblem(data);
    } catch (err) {
      setProblem(null);
      setError(err.message || "Unable to load problem.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchProblem();
  }, [fetchProblem]);

  return {
    problem,
    loading,
    error,
    refetch: fetchProblem,
  };
}