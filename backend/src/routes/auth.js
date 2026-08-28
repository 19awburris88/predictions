import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { signToken } from '../lib/auth.js'

export default function authRoutes(prisma) {
  const router = Router()

  // Who's in the group, and who has already claimed their name with a PIN.
  router.get('/members', async (_req, res) => {
    const members = await prisma.member.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true, pinHash: true },
    })
    res.json(members.map(({ pinHash, ...m }) => ({ ...m, claimed: Boolean(pinHash) })))
  })

  // One call handles both first-time claim and returning sign-in: an unclaimed
  // name takes whatever PIN it is given, a claimed one has to match.
  router.post('/login', async (req, res) => {
    const { memberId, pin, passcode } = req.body || {}

    if (String(passcode || '').trim().toLowerCase() !== String(process.env.GROUP_PASSCODE || '').toLowerCase()) {
      return res.status(401).json({ error: 'Wrong group passcode.' })
    }
    if (!/^\d{4,8}$/.test(String(pin || ''))) {
      return res.status(400).json({ error: 'PIN must be 4-8 digits.' })
    }

    const member = await prisma.member.findUnique({ where: { id: Number(memberId) } })
    if (!member) return res.status(404).json({ error: 'Pick your name from the list.' })

    if (!member.pinHash) {
      const pinHash = await bcrypt.hash(String(pin), 10)
      await prisma.member.update({ where: { id: member.id }, data: { pinHash } })
    } else if (!(await bcrypt.compare(String(pin), member.pinHash))) {
      return res.status(401).json({ error: 'That PIN does not match.' })
    }

    res.json({
      token: signToken(member),
      member: { id: member.id, name: member.name, slug: member.slug, isAdmin: member.isAdmin },
    })
  })

  return router
}
