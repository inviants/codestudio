import { createClient } from "@supabase/supabase-js";
import { demoSupabase } from "./demo/demoSupabase";

// Local demo mode: run `npm run dev:demo` to explore the UI with a fake,
// in-browser backend. The real Supabase project is never contacted.
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!DEMO_MODE && (!supabaseUrl || !supabaseKey)) {
  throw new Error("Supabase environment variables are missing!");
}

export const supabase = DEMO_MODE
  ? demoSupabase
  : createClient(supabaseUrl, supabaseKey);
