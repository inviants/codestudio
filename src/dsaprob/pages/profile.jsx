import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  UserRound,
  Mail,
  AtSign,
  Save,
  LoaderCircle,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

export default function Profile() {
  const navigate = useNavigate();

  const {
    user,
    profile,
    updateProfile,
    loading,
  } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    username: "",
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (profile) {
      setForm({
        fullName: profile.full_name || "",
        username: profile.username || "",
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/code-studio/login", { replace: true });
    }
  }, [loading, user, navigate]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setMessage("");
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      const { error } = await updateProfile(form);

      if (error) {
        if (error.code === "23505") {
          setErrorMessage("This username is already taken.");
        } else {
          setErrorMessage(error.message);
        }
        return;
      }

      setMessage("Profile updated successfully!");
    } catch (error) {
      setErrorMessage(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <LoaderCircle
          className="animate-spin text-[#F0440B]"
          size={28}
        />
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

      <div className="mx-auto max-w-4xl">

        {/* BACK BUTTON */}
        <button
          onClick={() => navigate("/code-studio")}
          className="mb-8 flex items-center gap-2 text-sm text-[#85847E] transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        {/* HEADER */}
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F0440B]">
            Account Settings
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-[#85847E]">
            Manage your personal information and account.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">

          {/* PROFILE CARD */}
          <div className="h-fit rounded-2xl border border-white/10 bg-[#191919] p-6">

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-white/10 bg-[#242424] text-[#F0440B]">
              <UserRound size={38} />
            </div>

            <h2 className="mt-4 text-center text-lg font-bold">
              {profile?.full_name || "Developer"}
            </h2>

            <p className="mt-1 text-center text-xs text-[#85847E]">
              {profile?.username
                ? `@${profile.username}`
                : "Username not set"}
            </p>

            <div className="mt-6 border-t border-white/10 pt-5">

              <div className="flex items-center gap-2 text-xs text-[#85847E]">
                <Mail size={14} />
                <span className="truncate">{user.email}</span>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-green-400">
                <ShieldCheck size={15} />
                Authenticated Account
              </div>

            </div>
          </div>

          {/* EDIT PROFILE */}
          <div className="rounded-2xl border border-white/10 bg-[#191919] p-6 sm:p-8">

            <h2 className="text-lg font-bold">
              Personal Information
            </h2>

            <p className="mt-1 text-xs text-[#85847E]">
              Update your student profile details.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">

              {/* FULL NAME */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#B7B5AD]">
                  Full Name
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#101010] px-4">
                  <UserRound size={17} className="text-[#85847E]" />

                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    maxLength={80}
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-[#666]"
                  />
                </div>
              </div>

              {/* USERNAME */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#B7B5AD]">
                  Username
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#101010] px-4">
                  <AtSign size={17} className="text-[#85847E]" />

                  <input
                    type="text"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="your_username"
                    maxLength={20}
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-[#666]"
                  />
                </div>

                <p className="mt-2 text-[11px] text-[#77766F]">
                  3–20 characters. Letters, numbers and underscores only.
                </p>
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#B7B5AD]">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#101010] px-4">
                  <Mail size={17} className="text-[#85847E]" />

                  <input
                    type="email"
                    value={user.email || ""}
                    readOnly
                    className="w-full bg-transparent py-3.5 text-sm text-[#85847E] outline-none"
                  />
                </div>
              </div>

              {/* SUCCESS */}
              {message && (
                <div className="rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-xs text-green-400">
                  {message}
                </div>
              )}

              {/* ERROR */}
              {errorMessage && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">
                  {errorMessage}
                </div>
              )}

              {/* SAVE BUTTON */}
              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F0440B] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#D83B09] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
}