import { Router } from 'express'
import { requireAuth } from '../lib/auth.js'

const STAKE_TYPES = new Set(['money', 'booze', 'other'])

const shape = (bet) => ({
  id: bet.id,
  terms: bet.terms,
  stake: bet.stake,
  stakeType: bet.stakeType,
  status: bet.status,
  proposer: { id: bet.proposer.id, name: bet.proposer.name },
  opponent: { id: bet.opponent.id, name: bet.opponent.name },
  winnerId: bet.winnerId,
  claimedWinnerId: bet.claimedWinnerId,
  claimedById: bet.claimedById,
  createdAt: bet.createdAt,
  settledAt: bet.settledAt,
})

export default function betRoutes(prisma) {
  const router = Router()
  router.use(requireAuth)

  const withMembers = { include: { proposer: true, opponent: true } }

  const load = async (id) =>
    prisma.bet.findUnique({ where: { id: Number(id) }, ...withMembers })

  const isParty = (bet, memberId) => bet.proposerId === memberId || bet.opponentId === memberId

  router.get('/', async (req, res) => {
    const bets = await prisma.bet.findMany({ ...withMembers, orderBy: { createdAt: 'desc' } })

    // Running ledger of settled bets, so the group can see who is up on who.
    const ledger = {}
    const touch = (m) => (ledger[m.id] ||= { id: m.id, name: m.name, won: 0, lost: 0, open: 0, spoils: [] })
    for (const bet of bets) {
      const p = touch(bet.proposer)
      const o = touch(bet.opponent)
      if (bet.status === 'settled' && bet.winnerId) {
        const winner = bet.winnerId === p.id ? p : o
        const loser = bet.winnerId === p.id ? o : p
        winner.won += 1
        loser.lost += 1
        winner.spoils.push({ from: loser.name, stake: bet.stake, stakeType: bet.stakeType })
      } else if (bet.status === 'active' || bet.status === 'proposed') {
        p.open += 1
        o.open += 1
      }
    }

    res.json({
      bets: bets.map(shape),
      ledger: Object.values(ledger).sort((a, b) => b.won - a.won || a.lost - b.lost || a.name.localeCompare(b.name)),
    })
  })

  router.post('/', async (req, res) => {
    const { opponentId, terms, stake, stakeType } = req.body || {}
    const opponent = Number(opponentId)

    if (!terms?.trim()) return res.status(400).json({ error: 'What is the bet?' })
    if (!stake?.trim()) return res.status(400).json({ error: 'What is on the line?' })
    if (!opponent || opponent === req.member.id) {
      return res.status(400).json({ error: 'Pick someone else to bet against.' })
    }
    if (!(await prisma.member.findUnique({ where: { id: opponent } }))) {
      return res.status(404).json({ error: 'That member does not exist.' })
    }

    const bet = await prisma.bet.create({
      data: {
        terms: terms.trim(),
        stake: stake.trim(),
        stakeType: STAKE_TYPES.has(stakeType) ? stakeType : 'other',
        proposerId: req.member.id,
        opponentId: opponent,
      },
      ...withMembers,
    })
    res.json(shape(bet))
  })

  // The opponent takes the bet, or passes on it.
  router.post('/:id/respond', async (req, res) => {
    const bet = await load(req.params.id)
    if (!bet) return res.status(404).json({ error: 'Bet not found.' })
    if (bet.opponentId !== req.member.id) return res.status(403).json({ error: 'Only the other side can answer this.' })
    if (bet.status !== 'proposed') return res.status(409).json({ error: 'This bet is no longer open.' })

    const status = req.body?.accept ? 'active' : 'declined'
    const updated = await prisma.bet.update({ where: { id: bet.id }, data: { status }, ...withMembers })
    res.json(shape(updated))
  })

  // Either side says who won; it only settles once the other side agrees.
  router.post('/:id/claim', async (req, res) => {
    const bet = await load(req.params.id)
    if (!bet) return res.status(404).json({ error: 'Bet not found.' })
    if (!isParty(bet, req.member.id) && !req.member.isAdmin) {
      return res.status(403).json({ error: 'Not your bet.' })
    }
    if (bet.status !== 'active') return res.status(409).json({ error: 'This bet is not live.' })

    const winnerId = Number(req.body?.winnerId)
    if (![bet.proposerId, bet.opponentId].includes(winnerId)) {
      return res.status(400).json({ error: 'The winner has to be one of the two of you.' })
    }

    // A commissioner ruling is final; a participant's claim waits on the other side.
    const adminRuling = req.member.isAdmin && !isParty(bet, req.member.id)
    const alreadyClaimed = bet.claimedById && bet.claimedById !== req.member.id
    const agrees = alreadyClaimed && bet.claimedWinnerId === winnerId

    if (adminRuling || agrees) {
      const updated = await prisma.bet.update({
        where: { id: bet.id },
        data: { status: 'settled', winnerId, settledAt: new Date(), claimedWinnerId: winnerId, claimedById: req.member.id },
        ...withMembers,
      })
      return res.json(shape(updated))
    }

    const updated = await prisma.bet.update({
      where: { id: bet.id },
      data: { claimedWinnerId: winnerId, claimedById: req.member.id },
      ...withMembers,
    })
    res.json(shape(updated))
  })

  router.post('/:id/void', async (req, res) => {
    const bet = await load(req.params.id)
    if (!bet) return res.status(404).json({ error: 'Bet not found.' })
    const canVoid =
      req.member.isAdmin || (bet.proposerId === req.member.id && bet.status === 'proposed')
    if (!canVoid) return res.status(403).json({ error: 'Only the proposer can pull a bet, before it is taken.' })

    const updated = await prisma.bet.update({ where: { id: bet.id }, data: { status: 'void' }, ...withMembers })
    res.json(shape(updated))
  })

  return router
}
