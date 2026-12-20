import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Loader2, AlertCircle } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import AuthField from "./AuthField";

export default function ResetPassword() {
  const navigate = useNavigate();
  const { updatePassword, user, loading: authLoading } = useAuth();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error } = await updatePassword(password);
    setLoading(false);

    if (error) setError(error.message || "Unable to update password.");
    else navigate("/code-studio", { replace: true });
  };

  if (!authLoading && !user) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Link expired</h1>
        <p className="mx-auto mt-3 max-w-xs text-[15px] leading-6 text-ink-3">
          This reset link is invalid or has expired. Request a new one to continue.
        </p>
        <Link
          to="/code-studio/forgot-password"
          className="mt-8 inline-flex h-12 items-center rounded-xl bg-brand px-8 text-sm font-bold text-white transition hover:bg-brand-hover"
        >
          Request new link
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Choose a new password</h1>
      <p className="mt-2 text-[15px] text-ink-3">Use at least 8 characters.</p>

      {error && (
        <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/10 p-3.5 text-sm text-danger">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <AuthField
          label="New password"
          icon={Lock}
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <AuthField
          label="Confirm password"
          icon={Lock}
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-brand text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover disabled:opacity-60"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Update password"}
        </button>
      </form>
    </>
  );
}
