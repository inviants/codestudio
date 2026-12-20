import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/ui/Toast";
import {
  getContests,
  getRegisteredIds,
  setRegistration,
} from "../services/contestService";

// Contests + the signed-in user's registrations, with optimistic toggling.
export function useContests() {
  const { user } = useAuth();
  const toast = useToast();

  const [contests, setContests] = useState([]);
  const [registered, setRegistered] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const userId = user?.id;

  const fetchAll = useCallback(async () => {
    try {
      const [list, ids] = await Promise.all([
        getContests(),
        getRegisteredIds(userId),
      ]);
      setContests(list);
      setRegistered(ids);
      setError("");
    } catch (err) {
      // Most likely the contests table has not been created yet.
      setError(err.message || "Unable to load contests.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const reload = () => {
    setLoading(true);
    return fetchAll();
  };

  const toggleRegistration = async (contest) => {
    if (!user || busyId) return;

    const id = String(contest.id);
    const wasRegistered = registered.has(id);

    setBusyId(id);
    setRegistered((prev) => {
      const next = new Set(prev);
      if (wasRegistered) next.delete(id);
      else next.add(id);
      return next;
    });
    setContests((prev) =>
      prev.map((c) =>
        c.id === contest.id
          ? { ...c, participants: Math.max(0, (c.participants || 0) + (wasRegistered ? -1 : 1)) }
          : c
      )
    );

    try {
      await setRegistration({ userId: user.id, contestId: contest.id, register: !wasRegistered });
      toast.success(
        wasRegistered
          ? `Unregistered from ${contest.title}.`
          : `You're registered for ${contest.title}.`
      );
    } catch (err) {
      toast.error(err.message || "Could not update registration.");
      fetchAll(); // roll back to server truth
    } finally {
      setBusyId(null);
    }
  };

  return { contests, registered, loading, error, busyId, reload, toggleRegistration };
}
