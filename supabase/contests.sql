-- Contest tables for Code Studio. Run once in the Supabase SQL editor.
-- (Demo mode does not need this: it generates sample contests locally.)

create table if not exists public.contests (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  title         text not null,
  description   text,
  rules         text,
  start_time    timestamptz not null,
  end_time      timestamptz not null,
  problem_slugs text[] not null default '{}',   -- slugs from the problems sheet
  created_at    timestamptz not null default now(),
  check (end_time > start_time)
);

create table if not exists public.contest_registrations (
  id          uuid primary key default gen_random_uuid(),
  contest_id  uuid not null references public.contests(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (contest_id, user_id)
);

alter table public.contests enable row level security;
alter table public.contest_registrations enable row level security;

-- Everyone signed in can read contests; only admins (service role) write them.
create policy "contests readable" on public.contests
  for select to authenticated using (true);

-- Users manage only their own registrations.
create policy "own registrations read" on public.contest_registrations
  for select to authenticated using (auth.uid() = user_id);
create policy "own registrations insert" on public.contest_registrations
  for insert to authenticated with check (auth.uid() = user_id);
create policy "own registrations delete" on public.contest_registrations
  for delete to authenticated using (auth.uid() = user_id);

-- Registration counts for the cards (no personal data exposed).
create or replace function public.contest_participant_counts()
returns table (contest_id uuid, participants bigint)
language sql security definer set search_path = public as $$
  select contest_id, count(*) from contest_registrations group by contest_id
$$;
grant execute on function public.contest_participant_counts() to authenticated;

-- ---------------------------------------------------------------------------
-- Contest scoring
-- Returns the submissions that count towards a contest: made inside the
-- contest window, for the contest's problems, by registered users.
-- Points / penalties are computed in the app (src/dsaprob/services/contestScoring.js).
-- ---------------------------------------------------------------------------
create or replace function public.contest_submissions(p_contest_id uuid)
returns table (user_id uuid, problem_id text, status text, submitted_at timestamptz)
language sql security definer set search_path = public as $$
  select s.user_id, s.problem_id::text, s.status, s.submitted_at
  from submissions s
  join contests c on c.id = p_contest_id
  join contest_registrations r on r.contest_id = c.id and r.user_id = s.user_id
  where s.submitted_at >= c.start_time
    and s.submitted_at <= c.end_time
    and s.problem_id::text = any (c.problem_slugs)
    and c.start_time <= now()          -- nothing is revealed before the start
$$;
grant execute on function public.contest_submissions(uuid) to authenticated;
