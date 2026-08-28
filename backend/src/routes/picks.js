import { Router } from 'express'
import { CATEGORIES, byKey } from '../lib/categories.js'
import { normalizeTeam } from '../lib/nfl.js'
import { getSettings } from '../lib/settings.js'
import { scoreMember } from '../lib/scoring.js'
import { requireAuth } from '../lib/auth.js'

export default function pickRoutes(prisma) {
  const router = Router()
  router.use(requireAuth)

  const resultsMap = async () =>
    Object.fromEntries((await prisma.result.findMany()).map((r) => [r.categoryKey, r.value]))

  router.get('/me', async (req, res) => {
    const picks = await prisma.pick.findMany({ where: { memberId: req.member.id } })
    res.json(Object.fromEntries(picks.map((p) => [p.categoryKey, p.value])))
  })

  router.put('/me', async (req, res) => {
    const { locked } = await getSettings(prisma)
    if (locked) return res.status(423).json({ error: 'Picks are locked — the season has kicked off.' })

    const incoming = req.body?.picks || {}
    const saved = {}
    const rejected = {}

    for (const [key, raw] of Object.entries(incoming)) {
      const category = byKey[key]
      if (!category) continue
      const value = String(raw ?? '').trim()

      if (!value) {
        await prisma.pick.deleteMany({ where: { memberId: req.member.id, categoryKey: key } })
        continue
      }
      let stored = value
      if (category.type === 'team') {
        const canonical = normalizeTeam(value)
        if (!canonical || (category.options && !category.options.includes(canonical))) {
          rejected[key] = `"${value}" isn't a valid pick for ${category.label}.`
          continue
        }
        stored = canonical
      }
      await prisma.pick.upsert({
        where: { memberId_categoryKey: { memberId: req.member.id, categoryKey: key } },
        update: { value: stored },
        create: { memberId: req.member.id, categoryKey: key, value: stored },
      })
      saved[key] = stored
    }

    res.json({ saved, rejected })
  })

  // Everyone's sheet. Before kickoff the values stay hidden so nobody copies —
  // only how many categories each person has filled in.
  router.get('/all', async (_req, res) => {
    const { locked } = await getSettings(prisma)
    const members = await prisma.member.findMany({ orderBy: { name: 'asc' }, include: { picks: true } })
    const results = await resultsMap()

    res.json({
      locked,
      members: members.map((m) => {
        const filled = m.picks.length
        const base = { id: m.id, name: m.name, slug: m.slug, filled, total: CATEGORIES.length }
        if (!locked) return base
        const { detail } = scoreMember(m.picks, results)
        return {
          ...base,
          picks: Object.fromEntries(m.picks.map((p) => [p.categoryKey, p.value])),
          grades: detail,
        }
      }),
    })
  })

  router.get('/leaderboard', async (_req, res) => {
    const members = await prisma.member.findMany({ include: { picks: true } })
    const results = await resultsMap()
    const settled = Object.keys(results)

    const standings = members
      .map((m) => {
        const { points, correct } = scoreMember(m.picks, results)
        return {
          id: m.id,
          name: m.name,
          slug: m.slug,
          points,
          correct,
          settled: settled.length,
          filled: m.picks.length,
        }
      })
      .sort((a, b) => b.points - a.points || b.correct - a.correct || a.name.localeCompare(b.name))

    let rank = 0
    let lastPoints = null
    standings.forEach((row, i) => {
      if (row.points !== lastPoints) { rank = i + 1; lastPoints = row.points }
      row.rank = rank
    })

    res.json({ standings, settledCategories: settled })
  })

  // What the room thinks: tallies per category, revealed after lock.
  router.get('/consensus', async (_req, res) => {
    const { locked } = await getSettings(prisma)
    if (!locked) return res.status(423).json({ error: 'Consensus unlocks at kickoff.' })

    const picks = await prisma.pick.findMany()
    const results = await resultsMap()
    const tally = {}
    for (const p of picks) {
      tally[p.categoryKey] ||= {}
      tally[p.categoryKey][p.value] = (tally[p.categoryKey][p.value] || 0) + 1
    }

    res.json(
      CATEGORIES.map((c) => ({
        key: c.key,
        label: c.label,
        group: c.group,
        points: c.points,
        result: results[c.key] ?? null,
        tally: Object.entries(tally[c.key] || {})
          .map(([value, count]) => ({ value, count }))
          .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)),
      }))
    )
  })

  return router
}
