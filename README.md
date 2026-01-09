# Gera

Gera is a micro-SaaS for turning raw notes into reports and teleprompter scripts, with local-only video recording.

## Stack

- Next.js (App Router) + TypeScript + TailwindCSS
- Supabase (Auth + Postgres)

## Features

- Public landing page with pricing and FAQ
- Authenticated app (Templates, Generate, History, Teleprompter, Settings)
- Local-only teleprompter recording (no uploads or storage)
- BYO Gemini/OpenAI keys for premium AI generation

## Local setup

1. **Install dependencies**

```bash
npm install
```

2. **Create env file**

```bash
cp .env.example .env.local
```

Fill in:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `KEY_ENCRYPTION_SECRET`
- `FREE_DAILY_AI_RUNS` (optional; default 0 for manual-only free plan)

3. **Supabase setup**

- Create a new Supabase project
- Run the SQL migration in `supabase/migrations/001_init.sql`
- Enable Email/Password auth in Supabase Auth settings

4. **Run the app**

```bash
npm run dev
```

## Supabase notes

- `workspaces.owner_user_id` is the workspace owner and drives RLS.
- All tables enforce RLS and restrict access to the workspace owner.
- Teleprompter recordings never touch Supabase. They remain on-device only.

## Deploy to Vercel

- Add the same environment variables from `.env.example` in Vercel.
- Set `NEXT_PUBLIC_SITE_URL` to your Vercel domain.
