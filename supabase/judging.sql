-- Server-side judging. Run once in the Supabase SQL editor.
-- Assumes: public.submissions(id, user_id, problem_id text, language, code, status,
-- submitted_at default now()) and public.user_solved_problems(user_id, problem_id).
-- REVIEW before running on production: step 2 removes the browser's ability to
-- write these tables (the Edge Function writes them instead).

-- 1. Private test cases ------------------------------------------------------
create table if not exists public.problem_tests (
  id          uuid primary key default gen_random_uuid(),
  problem_id  text    not null,              -- the problem slug
  position    integer not null default 0,    -- run order
  input       text    not null default '',   -- stdin
  output      text    not null,              -- expected stdout
  is_sample   boolean not null default false,-- sample tests may be shown to users on failure
  created_at  timestamptz not null default now(),
  unique (problem_id, position)
);

-- RLS on with NO policies + no grants = invisible to the browser (anon/authenticated).
-- Only the Edge Function (service role) can read it.
alter table public.problem_tests enable row level security;
revoke all on public.problem_tests from anon, authenticated;

-- 2. Only the server may record verdicts ---------------------------------------
-- Without this, anyone could POST {"status":"Accepted"} straight to the API.
revoke insert, update, delete on public.submissions from anon, authenticated;
revoke insert, update, delete on public.user_solved_problems from anon, authenticated;

-- Reading is unchanged (existing SELECT policies keep working).

-- 3. Example: tests for the "two-sum" problem ---------------------------------
-- insert into public.problem_tests (problem_id, position, input, output, is_sample) values
--   ('two-sum', 0, E'4\n2 7 11 15\n9', '0 1', true),
--   ('two-sum', 1, E'3\n3 2 4\n6',      '1 2', false),
--   ('two-sum', 2, E'2\n3 3\n6',        '0 1', false);
