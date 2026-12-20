// Supabase Edge Function: judge-submission
//
// The browser sends only { problem_id, language, code }. This function loads
// the hidden tests (a table the browser cannot read), runs the code on Judge0,
// compares the real output and records the verdict. The browser never sees the
// tests and cannot write a verdict itself.
//
// Deploy:  supabase functions deploy judge-submission
// Secrets: see supabase/README.md
import { createClient } from "jsr:@supabase/supabase-js@2";
import { createJudge0Runner } from "../_shared/judge0.ts";
import { processSubmission } from "../_shared/submit.ts";
import type { SubmitDeps } from "../_shared/submit.ts";
import type { TestCase } from "../_shared/judging.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authorization = req.headers.get("Authorization") ?? "";

  // Who is calling? (verified by Supabase, not taken from the request body)
  const asUser = createClient(url, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: auth, error: authError } = await asUser.auth.getUser();
  if (authError || !auth.user) return json(401, { error: "Please log in to submit." });
  const userId = auth.user.id;

  // Same access gate as the rest of Code Studio
  const access = await asUser.functions.invoke("verify-code-studio-access");
  if (access.error || access.data?.allowed !== true) {
    return json(403, { error: "Code Studio access is not enabled for your account." });
  }

  // Privileged client: bypasses RLS. Used only for the private tests table and
  // for writing verdicts.
  const admin = createClient(url, serviceKey);

  const runner = createJudge0Runner({
    baseUrl: Deno.env.get("JUDGE0_URL") ?? "https://ce.judge0.com",
    headers: Deno.env.get("JUDGE0_AUTH_TOKEN")
      ? { "X-Auth-Token": Deno.env.get("JUDGE0_AUTH_TOKEN")! }
      : undefined,
  });

  const deps: SubmitDeps = {
    async getTests(problemId): Promise<TestCase[]> {
      // Preferred: private `problem_tests` table (sample + hidden tests)
      const { data, error } = await admin
        .from("problem_tests")
        .select("input, output, is_sample")
        .eq("problem_id", problemId)
        .order("position", { ascending: true });
      if (error) throw error;

      if (data && data.length > 0) {
        return data.map((t) => ({ input: t.input, output: t.output, hidden: !t.is_sample }));
      }

      // Fallback: the public sample from the problems sheet (limited check)
      const sheetUrl = Deno.env.get("PROBLEMS_API_URL");
      if (!sheetUrl) return [];

      const res = await fetch(sheetUrl);
      if (!res.ok) return [];
      const rows = await res.json();
      const row = (Array.isArray(rows) ? rows : []).find(
        (r) => String(r["Problem Slug"] ?? "").toLowerCase() === problemId.toLowerCase(),
      );
      if (!row || !String(row["Sample Output"] ?? "").trim()) return [];

      return [{
        input: String(row["Sample Input"] ?? ""),
        output: String(row["Sample Output"]),
        hidden: false,
      }];
    },

    async countRecent(uid, sinceIso) {
      const { count, error } = await admin
        .from("submissions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", uid)
        .gte("submitted_at", sinceIso);
      if (error) throw error;
      return count ?? 0;
    },

    run: ({ code, language, input }) => runner({ code, language, input }),

    async saveSubmission(row) {
      const { data, error } = await admin
        .from("submissions")
        .insert(row)
        .select("id, language, status, submitted_at, code")
        .single();
      if (error) throw error;
      return data;
    },

    async markSolved(uid, problemId) {
      const { error } = await admin
        .from("user_solved_problems")
        .upsert({ user_id: uid, problem_id: problemId }, {
          onConflict: "user_id,problem_id",
          ignoreDuplicates: true,
        });
      if (error) throw error;
    },
  };

  try {
    const body = await req.json().catch(() => ({}));
    const result = await processSubmission(deps, userId, body);
    return json(result.status, result.body);
  } catch (err) {
    console.error("judge-submission failed:", err);
    return json(500, { error: "Judging failed. Please try again." });
  }
});
