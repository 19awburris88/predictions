import { Router } from 'express'
import { byKey } from '../lib/categories.js'
import { normalizeTeam } from '../lib/nfl.js'
import { requireAuth, requireAdmin } from '../lib/auth.js'

export default function adminRoutes(prisma) {
  const router = Router()
  router.use(requireAuth, requireAdmin)

  // Record what actually happened in a category. Sending an empty value un-settles it.
  router.put('/results/:key', async (req, res) => {
    const category = byKey[req.params.key]
    if (!category) return res.status(404).json({ error: 'Unknown category.' })

    const value = String(req.body?.value ?? '').trim()
    if (!value) {
      await prisma.result.deleteMany({ where: { categoryKey: category.key } })
      return res.json({ categoryKey: category.key, value: null })
    }

    let stored = value
    if (category.type === 'team') {
      const canonical = normalizeTeam(value)
      if (!canonical) return res.status(400).json({ error: `"${value}" isn't a team.` })
      stored = canonical
    }
    const result = await prisma.result.upsert({
      where: { categoryKey: category.key },
      update: { value: stored, settledAt: new Date() },
      create: { categoryKey: category.key, value: stored },
    })
    res.json(result)
  })

  router.get('/results', async (_req, res) => res.json(await prisma.result.findMany()))

  // Force one pick correct/incorrect when the loose name match calls it wrong.
  router.put('/picks/:id/override', async (req, res) => {
    const raw = req.body?.overrideCorrect
    const overrideCorrect = raw === null || raw === undefined ? null : Boolean(raw)
    const pick = await prisma.pick.update({
      where: { id: Number(req.params.id) },
      data: { overrideCorrect },
    })
    res.json(pick)
  })

  router.put('/settings', async (req, res) => {
    const updates = req.body || {}
    for (const [key, value] of Object.entries(updates)) {
      if (!['lockAt', 'season'].includes(key)) continue
      await prisma.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      })
    }
    res.json({ ok: true })
  })

  router.post('/members', async (req, res) => {
    const name = String(req.body?.name || '').trim()
    if (!name) return res.status(400).json({ error: 'Name required.' })
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const existing = await prisma.member.findUnique({ where: { name } })
    if (existing) return res.status(409).json({ error: `${name} is already in the group.` })
    res.json(await prisma.member.create({ data: { name, slug } }))
  })

  // Clears a PIN so someone locked out can re-claim their name.
  router.post('/members/:id/reset-pin', async (req, res) => {
    await prisma.member.update({ where: { id: Number(req.params.id) }, data: { pinHash: null } })
    res.json({ ok: true })
  })

  return router
}
