# The Group Chat — NFL Predictions

A season-long predictions board for a group chat: everyone submits picks across 26
categories before kickoff, the sheet stays sealed until the season starts, and the
standings score themselves as results come in. Side bets included.

## Stack

- **frontend** — React 18, Vite, MUI v6, React Router
- **backend** — Express, Prisma, PostgreSQL

## Running it

```bash
createdb nfl_predictions

cd backend
npm install
cp .env.example .env        # set DATABASE_URL, JWT_SECRET and GROUP_PASSCODE
npx prisma migrate dev
npm run seed                # imports data/picks-seed.csv
npm run dev                 # http://localhost:4000

cd ../frontend
npm install
npm run dev                 # http://localhost:5173
```

The Vite dev server proxies `/api` to port 4000, so no frontend environment variables are
needed locally.

Seeding reads `data/picks-seed.csv` — the group's spreadsheet export, one row per member
and one column per category. Members listed there are created automatically; anyone whose
cells are filled in gets those picks pre-loaded and can still edit them until lock.

## How it works

**Signing in.** No accounts to manage: a shared group passcode, pick your name from the
list, then claim it with a 4–8 digit PIN. The member flagged `isAdmin` in the seed gets
the Commissioner page. This is a group chat, not a bank — the passcode is the front door.

**Picks.** 26 categories worth 54 points, defined in `backend/src/lib/categories.js`.
Team categories render as dropdowns scoped to the valid set (AFC North offers four teams,
AFC Champion offers sixteen) and are validated server-side. Player and coach categories
are free text.

**Locking.** Picks are editable until `lockAt` (default: 2026 kickoff, adjustable from the
Commissioner page). Before then, nobody can see anyone else's sheet — The Board and
Consensus both refuse to return values. After lock, everything is public and frozen.

**Scoring.** Team picks are graded on an exact match after normalization, so `Dallas`,
`Cowboys` and `cowboys` are the same answer. Player picks are graded on a loose name match
because the group writes `Lamar`, `Dak` and `Stingly` — any token within a small edit
distance of the real winner counts. When that guesses wrong, a per-pick admin override
(`PUT /api/admin/picks/:id/override`) forces the call either way.

**Side bets.** Head-to-head wagers for cash, a bottle, or whatever. Settlement is
two-sided: one party names the winner, the bet stays live until the other agrees. The
commissioner can rule outright. A running ledger tracks each member's W–L and what
they're owed.

## Deploying

The API and database live on Render, the frontend on Netlify.

**Render** reads `render.yaml` as a blueprint: it provisions Postgres, generates a
`JWT_SECRET`, runs migrations and seeds the group on first build. Two variables have to be
set by hand in the dashboard:

- `GROUP_PASSCODE` — the passcode you give the group
- `CORS_ORIGIN` — your Netlify URL, so nothing else can call the API

The seed runs as part of the build but no-ops once members exist, so redeploys will never
overwrite picks people have edited. Pass `FORCE_SEED=true` to re-import on purpose.

**Netlify** reads `netlify.toml` at the repo root — it builds `frontend/` and rewrites all
routes to `index.html` for React Router. Set one environment variable:

- `VITE_API_URL` — the Render service origin, e.g. `https://nfl-predictions-api.onrender.com`

Deploy the API first so you have its URL, then the frontend, then come back and fill in
`CORS_ORIGIN` with the Netlify URL.

**On the free tiers:** the Render web service sleeps after 15 minutes idle and takes
roughly a minute to wake, so the first person to visit each day waits. Render's free
Postgres also expires after 90 days — point `DATABASE_URL` at a Neon database if you want
storage that sticks around without paying.
