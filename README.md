

# EduClash
EduClash is a web app that takes lecture slides and turns them into interactive quizzes using AI.
You can add friends, create teams and compete with each other to enhance revision.


## What is the problem?

Most students struggle to stay engaged
with lecture slides.
This is exasperated by some lecturers
making the slides so dry, you start seeing an
oasis in them.
Revision starts feeling passive and
repetitive, leading to poor retention and
low motivation.

## How we address it?

By turning your lecturer’s boring slides into a
dynamic, mentally stimulating dopamine
machine. Earn XP, keep streaks and climb the leaderboards in your education journey.

## Key features:
>Turn lecture slides into quizzes
>
>Answer multiple choice and true/false questions
>
>Invite your friends to compete
>
>Compare high scores and win/loss ratios
>
>Keep track of daily progress
>
>LEARN!

## Tech Stack

> Frontend - React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, React Hook Form + Zod

> Backend/ API  - Supabase Postgres (RPCs + Row Level Security), Deno Edge Function

> Database - Supabase (Postgres + Auth + Storage)

> AI - Gemini API

## Architecture

EduClash has **no separate backend server**. The React SPA talks to Supabase
directly, and all server-side logic lives in two places:

```
React SPA  ──▶  Supabase Postgres  ──▶  RPCs (game logic) + RLS (authorization)
    │
    └────────▶  Edge Function (generate-quiz)  ──▶  Gemini API
```

- **Postgres RPCs** run the game mechanics as atomic transactions:
  - `submit_quiz_attempt` — scores the attempt, awards XP, updates the streak,
    and auto-completes the challenge once both players have submitted.
  - `complete_challenge` — picks the winner by score, breaking ties on
    completion time, and awards the +25 XP prize.
  - `update_streak` — UTC-safe daily streak using Postgres `current_date`.
  - `generate_invite_code` — unique 6-char team invite codes.
- **Row Level Security is the only authorization layer.** Every table has RLS
  policies scoped to `auth.uid()` (and team membership); there is no backend
  middleware to fall back on.
- **`generate-quiz` Edge Function** validates the caller's JWT, pulls the
  extracted lecture text, and calls Gemini with a JSON-schema structured-output
  contract (with retry + exponential backoff) before inserting the quiz.

### Key design decisions
- **Client-side extraction** — PDF text via `pdfjs-dist` (lazy-loaded) and PPTX
  via `jszip` XML parsing, both in-browser; only the extracted text is stored.
- **Challenge lifecycle** needs no polling or cron: `submit_quiz_attempt`
  detects when both attempts exist and finalizes the challenge itself.
- **Mobile-first** UI designed at 375px with a 3-tab bottom nav.

## Getting Started

```bash
npm install
npm run dev      # Vite dev server on http://localhost:5173
npm run test:run # run the Vitest suites
npm run build    # production build
```

Create a `.env` with:

```
VITE_SUPABASE_URL=        # Supabase project URL
VITE_SUPABASE_ANON_KEY=   # Supabase anon key
```

`GEMINI_API_KEY` is set as an Edge Function secret in Supabase and is never
exposed to the frontend.

Database setup: run `supabase/schema.sql` once, then apply
`supabase/migrations/0002_indexes_and_constraints.sql`.
