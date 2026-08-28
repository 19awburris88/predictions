# The Group Chat — NFL Predictions

A season-long predictions board for a group chat: everyone submits picks across 26
categories before kickoff, the sheet stays sealed until the season starts, and the
standings score themselves as results come in. Side bets included.

## Stack

- **frontend** — React 18, Vite, MUI v6, React Router
- **backend** — Express, Prisma, SQLite

## Running it

```bash
cd backend
npm install
cp .env.example .env        # set JWT_SECRET and GROUP_PASSCODE
npx prisma migrate dev
npm run seed                # imports data/picks-seed.csv
npm run dev                 # http://localhost:4000

cd ../frontend
npm install
npm run dev                 # http://localhost:5173
```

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

## Notes

SQLite and a local `.env` are fine for development. Before this goes live for the group,
move to Postgres and set a real `JWT_SECRET` and `GROUP_PASSCODE`.
