import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Lock, ArrowRight, Loader2, FlaskConical, AlertCircle } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { DEMO_MODE } from "../../lib/supabase";
import { DEMO_CREDENTIALS } from "../../lib/demo/demoData";

import AuthField from "./AuthField";
import GoogleButton from "./GoogleButton";

export default function Login() {
  const { signIn, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (credentials) => {
    setError("");
    setLoading(true);

    try {
      const { error } = await signIn(credentials);
      if (error) throw error;
      // AuthLayout redirects as soon as the session is available.
    } catch (err) {
      setError(err.message || "Unable to log in.");
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    login({ email, password });
  };

  const handleGoogleLogin = async () => {
    setError("");
    setGoogleLoading(true);

    const { error } = await signInWithGoogle();

    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Welcome back</h1>
      <p className="mt-2 text-[15px] text-ink-3">
        Sign in to continue your coding journey.
      </p>

      {DEMO_MODE && (
        <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <FlaskConical size={14} /> Local demo mode
          </div>
          <p className="mt-1.5 text-xs leading-5 text-ink-3">
            Explore with sample data — nothing touches the real database.
          </p>
          <button
            type="button"
            onClick={() => {
              setEmail(DEMO_CREDENTIALS.email);
              setPassword(DEMO_CREDENTIALS.password);
              login(DEMO_CREDENTIALS);
            }}
            className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg bg-amber-400 px-3.5 text-xs font-bold text-black transition hover:bg-amber-300"
          >
            Use demo account <ArrowRight size={14} />
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/10 p-3.5 text-sm text-danger">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="mt-7 space-y-6">
        <GoogleButton onClick={handleGoogleLogin} loading={googleLoading} disabled={loading}>
          Continue with Google
        </GoogleButton>

        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-line" />
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-3">
            or with email
          </span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={handleLogin} className="space-y-5" noValidate={false}>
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

          <AuthField
            label="Password"
            icon={Lock}
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            action={
              <Link
                to="/code-studio/forgot-password"
                className="text-xs font-medium text-brand hover:underline"
              >
                Forgot password?
              </Link>
            }
          />

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-hover active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>
                Sign in <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
      </div>

      <p className="mt-8 text-center text-sm text-ink-3">
        New to INVIANTS?{" "}
        <Link to="/code-studio/signup" className="font-semibold text-brand hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
