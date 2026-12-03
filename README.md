# Delulu Wall

A midnight carnival sticker wall where people post their most **delulu** goals, get a shareable card, and vote on how delulu each goal is. When someone achieves their goal, they slam the **Reality Check Passed** stamp onto it.

## Quick Start (Zero-Setup Local Mode)

When Supabase environment variables are omitted, the app automatically falls back to a local JSON store (`data/delulu-wall.json`) pre-seeded with 16 realistic goals.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase project URL. Leave blank for local JSON fallback. |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Supabase service role key (server-side only). |
| `ADMIN_SECRET` | For `/admin` | Secret password to unlock `/admin` moderation queue. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical base URL for OG metadata (`https://...`). |
| `NEXT_PUBLIC_CA` | No | Contract address string for footer copy button (hidden if unset). |
| `VOTE_SALT` | Recommended | Server salt for anonymous `voter_hash` generation. |

## Supabase Postgres Setup

1. Create a Supabase project.
2. Run the SQL migration in [supabase/migrations/001_init.sql](supabase/migrations/001_init.sql) inside the Supabase SQL Editor. This creates:
   - `goals` table
   - `votes` table with primary key `(goal_id, voter_hash)`
   - `reports` table with primary key `(goal_id, reporter_hash)`
   - Atomic RPC functions `cast_vote` and `report_goal`
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.
4. On first load, if `goals` is empty, the server automatically seeds the 16 starter goals.

## Free Production Deploy (100% Free Tier: Supabase + Vercel)

To host one shared global Delulu Wall with a public HTTPS URL at zero cost:

1. **Create a free Supabase Postgres DB:**
   - Go to [supabase.com](https://supabase.com) and create a new free project.
   - Open **SQL Editor** -> paste & run [supabase/migrations/001_init.sql](supabase/migrations/001_init.sql).
   - Copy **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`) and **service_role secret** (`SUPABASE_SERVICE_ROLE_KEY`) from *Project Settings -> API*.
2. **Push `delulu-wall/` to GitHub** (free repo).
3. **Deploy to Vercel (Hobby Free Tier):**
   - Go to [vercel.com](https://vercel.com) -> **Add New Project** -> import your GitHub repo.
   - Add Environment Variables:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `ADMIN_SECRET` (your chosen moderation password)
     - `VOTE_SALT` (any random string)
     - `NEXT_PUBLIC_SITE_URL` (your Vercel URL, e.g. `https://delulu-wall.vercel.app` — also falls back automatically to `VERCEL_PROJECT_PRODUCTION_URL`!)
     - `NEXT_PUBLIC_CA` (optional contract address)
   - Click **Deploy**. On the first visit, the server seeds the 16 starter goals into Postgres automatically, and every visitor worldwide shares the same live wall.

## Routes

- `/` — Hero with cursor-tracking Delulu mascot, goal composer + live sticker preview, and tabbed masonry wall (`Trending`, `New`, `Passed`).
- `/g/[id]` — Dedicated shareable goal card with Vote, Share on X, Download `1080x1080` PNG, Copy Link, and author-only "Mark as achieved" control.
- `/api/og` & `/api/og/[id]` — Server-rendered `next/og` images (`1200x630` for X unfurls and `?format=square` `1080x1080` for PNG downloads).
- `/admin` — Moderation desk protected by `ADMIN_SECRET` to unhide or delete reported goals.
