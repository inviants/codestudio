import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // FETCH STUDENT PROFILE
  const fetchProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, username, created_at")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Profile fetch error:", error);
      return;
    }

    setProfile(data);
  }, []);

  // AUTH INITIALIZATION
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error("Session error:", error);
      }

      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        await fetchProfile(session.user.id);
      }

      if (mounted) {
        setLoading(false);
      }
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (!mounted) return;

        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (!currentSession?.user) {
          setProfile(null);
        } else if (
          event === "SIGNED_IN" ||
          event === "USER_UPDATED"
        ) {
          setTimeout(() => {
            if (mounted) {
              fetchProfile(currentSession.user.id);
            }
          }, 0);
        }

        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  // SIGN UP
  const signUp = async ({ email, password, fullName }) => {
    return await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });
  };

  // LOGIN
  const signIn = async ({ email, password }) => {
    return await supabase.auth.signInWithPassword({
      email,
      password,
    });
  };

  // GOOGLE SIGN IN / SIGN UP
  const signInWithGoogle = async () => {
    return await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/code-studio`,
      },
    });
  };

  // LOGOUT
  const signOut = async () => {
    return await supabase.auth.signOut();
  };

  // FORGOT PASSWORD
  const resetPassword = async (email) => {
    return await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/code-studio/reset-password`,
    });
  };

  // UPDATE PASSWORD
  const updatePassword = async (password) => {
    return await supabase.auth.updateUser({
      password,
    });
  };

  // UPDATE STUDENT PROFILE
  const updateProfile = async ({ fullName, username }) => {
    if (!user) {
      return {
        error: new Error("User not authenticated"),
      };
    }

    const cleanName = fullName.trim();
    const cleanUsername = username.trim().toLowerCase();

    if (!cleanName || !cleanUsername) {
      return {
        error: new Error("Name and username are required."),
      };
    }

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      return {
        error: new Error("Invalid username format."),
      };
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: cleanName,
        username: cleanUsername,
      })
      .eq("id", user.id)
      .select("id, full_name, username, created_at")
      .single();

    if (error) {
      return { error };
    }

    setProfile(data);

    // Update name in Supabase Auth metadata
    const { error: authError } = await supabase.auth.updateUser({
      data: {
        full_name: cleanName,
      },
    });

    if (authError) {
      console.error("Auth metadata update error:", authError);
    }

    return {
      data,
      error: null,
    };
  };

  const value = {
    user,
    session,
    profile,
    loading,

    isAuthenticated: !!user,

    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    fetchProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}