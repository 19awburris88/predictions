import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'
import { CATEGORIES, CATEGORY_GROUPS, TOTAL_POINTS } from './lib/categories.js'
import { ALL_TEAMS, DIVISIONS } from './lib/nfl.js'
import { getSettings } from './lib/settings.js'
import authRoutes from './routes/auth.js'
import pickRoutes from './routes/picks.js'
import betRoutes from './routes/bets.js'
import adminRoutes from './routes/admin.js'

const prisma = new PrismaClient()
const app = express()

// In production only the deployed frontend may call the API; with no allow-list
// configured (local dev) anything goes.
const allowed = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean)

app.use(
  cors({
    origin: allowed.length
      ? (origin, cb) =>
          !origin || allowed.includes(origin)
            ? cb(null, true)
            : cb(new Error("Origin not allowed"))
      : true,
  })
)
app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ ok: true }))

// Everything the client needs to render the form and the board.
app.get('/api/config', async (_req, res) => {
  const settings = await getSettings(prisma)
  res.json({
    categories: CATEGORIES,
    groups: CATEGORY_GROUPS,
    totalPoints: TOTAL_POINTS,
    teams: ALL_TEAMS,
    divisions: DIVISIONS,
    ...settings,
  })
})

app.use('/api/auth', authRoutes(prisma))
app.use('/api/picks', pickRoutes(prisma))
app.use('/api/bets', betRoutes(prisma))
app.use('/api/admin', adminRoutes(prisma))

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Something broke on our end.' })
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`API listening on http://localhost:${port}`))
