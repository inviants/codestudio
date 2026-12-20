# Code Studio – UI/UX review & changes

## Run the demo locally

```powershell
npm install
npm run dev:demo
```

Open http://127.0.0.1:5173/code-studio/login and click **Use demo account**, or type:

| Email | Password |
|---|---|
| `demo@inviants.dev` | `Demo@12345` |

Demo mode (`.env.demo`, `VITE_DEMO_MODE=true`) swaps the Supabase client for an
in-browser fake (`src/lib/demo/`). Accounts are pre-approved and need no email
verification; sign-ups also work instantly. **Nothing is sent to your real
Supabase project.** Normal `npm run dev` / `npm run build` are unchanged and use
the real backend.

## Architecture (as found)

- React 19 + Vite + Tailwind v4, React Router 7.
- Auth/DB: Supabase (`profiles`, `submissions`, `bookmarks`, `user_solved_problems`,
  RPC `get_public_leaderboard_submissions`, edge function
  `verify-code-studio-access` gating access).
- Problems and course topics: Google Apps Script (Google Sheets) endpoints.
- Code execution: public Judge0 CE. Editor: Monaco.

## Problems found

| Area | Issue |
|---|---|
| Consistency | Dark shell, but Problems page and the workspace description were light; 3 different dark backgrounds; theme depended on the visitor's OS. |
| Auth | Login/Signup rendered *inside* the app shell (sidebar + nav visible while logged out). `signInWithGoogle` was called but never defined (Google button crashed). `/forgot-password` link had no page. |
| Navigation | Sidebar collapse didn't resize content. Settings / Help / bell / "Keep Learning" were dead. Navbar search did nothing useful (`?search=` was ignored). `⌘K` badge was cosmetic. |
| Broken links | Dashboard quick-links pointed at `/code-studio/Practice Problems` etc. (routes that don't exist). |
| Responsiveness | Problems table forced 700px horizontal scroll on phones; workspace stacked two 650px panes. |
| Performance | Problems API fetched 3–4× per page; submissions polled every 3–5 s; Monaco loaded from a CDN; all pages in one bundle. |
| Accessibility | No focus styles, low-contrast greys, unlabeled icon buttons, `alert()` for errors. |
| Hygiene | Unused deps (`three`, `@react-three/*`, `axios`, `papaparse`) and ~11 unused components. |

## Changes made

- **Design system** (`src/index.css`): tokens (`canvas/surface/ink/line/brand`), Inter + JetBrains Mono (bundled), focus rings, scrollbars, skeletons, reduced-motion support; dark forced via `.dark` so it never flips with OS.
- **Auth**: new split-screen layout, shared fields, password-strength meter, working Google handler, Forgot/Reset password pages, redirect-after-login, restyled "access required" screen with sign-out.
- **App shell**: collapsible sidebar that resizes content (remembered), mobile drawer with Esc/scroll-lock, focus mode in the problem workspace, skip link, working **Ctrl/⌘+K command palette** (pages + problems), accessible profile menu, 404 page.
- **Dashboard**: new hero, stat cards, per-difficulty progress, donut, "Up next" suggestions, skeleton loading, fixed quick-links.
- **Problems**: dark, segmented difficulty filter, status tabs (To do / Attempted / Solved), mobile card list, toasts instead of `alert()`, `?search=` honoured.
- **Workspace**: full-height two-pane layout, Problem/Code tabs on mobile, themed Monaco (bundled locally, not from CDN), console with status chip, `Ctrl+Enter` to run.
- **Consistency pass** on Leaderboard, Submissions, Profile, Languages (shared header + spacing).
- **Perf**: request cache for problems, lazy-loaded routes, polling relaxed to 30 s.

## Judging (server-side)

"Accepted" means the program's **output matches the expected output on every
test case**, and the verdict is produced **on the server**.

- **Submit** sends only `{ problem_id, language, code }` to the `judge-submission`
  Supabase Edge Function (`supabase/functions/judge-submission/`). The function
  verifies the login and Code Studio access, rate-limits (10/min/user), loads the
  tests from the private `problem_tests` table, runs the code on Judge0, compares
  output, saves the verdict and marks the problem solved. The browser never sees
  hidden tests and cannot write a verdict (`supabase/judging.sql` revokes direct
  writes to `submissions` / `user_solved_problems`).
- **Run** checks only the public sample, in the browser; nothing is saved.
- Comparison rules (whitespace-insensitive, `2` = `2.0`, `True` = `true`) live in
  `supabase/functions/_shared/judging.ts` and are shared by the app, the function
  and the demo.
- Verdicts: Accepted / Wrong Answer / Time Limit Exceeded / Compilation Error /
  Runtime Error. No tests configured = "Not Judged" (never accepted, not saved).
- **Setup:** see `supabase/README.md` (run `contests.sql` + `judging.sql`, set
  secrets, `supabase functions deploy judge-submission`, add rows to
  `problem_tests`). Do **not** keep hidden tests in the Google Sheet: its API is public.
- Demo mode emulates the function in the browser using the same pipeline, so the
  flow can be tried without a server (demo hidden tests are part of the demo bundle).
- Old submissions keep their old (unverified) "Accepted" status.
- The shared public Judge0 server is rate limited; for real traffic run your own
  and set `JUDGE0_URL`.

## Contests

New **Contests** page (sidebar + Ctrl/⌘+K) with a featured live/next contest and
countdown, Live/Upcoming/Past tabs, registration, and a detail page (rules,
problems unlock at start). Real mode reads the `contests` and
`contest_registrations` tables: run `supabase/contests.sql` once in the Supabase
SQL editor and add rows to `contests` (`problem_slugs` = slugs from the problems
sheet). Demo mode generates sample contests automatically.

**Scoring** (`src/dsaprob/services/contestScoring.js`, ICPC-style): Easy 10 /
Medium 20 / Hard 40 points; first accepted submission per problem only; only
submissions inside the contest window by registered users; rank by points, then
lowest penalty (minutes to each solve + 5 per wrong attempt before it); equal
points and penalty share a rank. The contest page has a **Standings** tab
(auto-refreshes every 30 s while live), a "Your rank" chip and solved ticks.
Real mode needs the `contest_submissions` function in `supabase/contests.sql`.
Scoring uses the real judge below.

## Recommended next (not done)

1. ~~Judging is not real~~ — **fixed**, including server-side (see "Judging").
2. `VITE_COURSE_COUPON` (and any `VITE_*`) is shipped to every browser. Keep secrets server-side.
3. ~~Remove unused deps and dead components~~ — done (removed `three`, `@react-three/*`, `axios`, `papaparse` and 11 unused components).
5. Optional **light theme**: tokens make this feasible; older pages still use hard-coded hex colours that need migrating to tokens first.
6. Settings page (notifications, editor font size, default language) and a real notifications feed before re-adding the bell.
7. Add tests (Vitest + Testing Library) and fix the remaining pre-existing lint errors (`react-hooks/set-state-in-effect` in older pages).
8. Monaco adds ~1 MB (gzip) to the workspace chunk only; acceptable, but consider `@monaco-editor/react` CDN + SRI if bundle size matters more than offline support.
