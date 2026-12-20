import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, Loader2, MailCheck, AlertCircle } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import AuthField from "./AuthField";

export default function ForgotPassword() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await resetPassword(email.trim());

    setLoading(false);

    if (error) setError(error.message || "Unable to send reset email.");
    else setSent(true);
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-success/20 bg-success/10 text-success">
          <MailCheck size={28} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Check your inbox</h1>
        <p className="mx-auto mt-3 max-w-xs text-[15px] leading-6 text-ink-3">
          If an account exists for <span className="font-medium text-ink">{email}</span>,
          you will receive a password reset link shortly.
        </p>
        <Link to="/code-studio/login" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
          <ArrowLeft size={16} /> Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <Link to="/code-studio/login" className="mb-8 inline-flex items-center gap-2 text-sm text-ink-3 transition hover:text-ink">
        <ArrowLeft size={16} /> Back to sign in
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-ink">Reset your password</h1>
      <p className="mt-2 text-[15px] leading-6 text-ink-3">
        Enter your account email and we'll send you a link to choose a new password.
      </p>

      {error && (
        <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/10 p-3.5 text-sm text-danger">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <AuthField
          label="Email address"
          icon={Mail}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />

        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-brand text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover disabled:opacity-60"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Send reset link"}
        </button>
      </form>
    </>
  );
}
