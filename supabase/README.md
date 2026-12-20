# Supabase setup

## 1. Database

Run in the SQL editor (in this order):

1. `contests.sql` – contests, registrations, contest standings function.
2. `judging.sql` – private `problem_tests` table and **locks submissions so only the server can write them**.

## 2. Server-side judging (Edge Function)

```powershell
supabase login
supabase link --project-ref <your-project-ref>

# Optional but recommended: your own code-runner settings
supabase secrets set PROBLEMS_API_URL="<your Google Apps Script problems URL>"
supabase secrets set JUDGE0_URL="https://ce.judge0.com"        # or your own Judge0
supabase secrets set JUDGE0_AUTH_TOKEN="<token if your Judge0 needs one>"

supabase functions deploy judge-submission
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are provided to the function automatically.
The service-role key never leaves the server.

## 3. Adding test cases

Insert rows into `problem_tests` (see the example at the bottom of `judging.sql`):
`problem_id` = the problem slug, `is_sample = true` for the sample shown to users.
Hidden tests (`is_sample = false`) are never sent to the browser.

If a problem has no rows, the function falls back to the **sample output from the problems sheet**
(needs `PROBLEMS_API_URL`). That is a limited check - add real tests for anything that is graded.

> **Do not keep hidden tests in the Google Sheet.** The sheet API is public, so anything in it is readable by anyone.

## 4. Notes

- The public Judge0 server (`ce.judge0.com`) is shared and rate limited. All users share the Edge Function's
  IP, so for real traffic run your own Judge0 or use a hosted plan, and set `JUDGE0_URL`.
- Each user is limited to 10 submissions per minute.
- The function re-checks the user's login and the `verify-code-studio-access` gate on every submission.
