import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'dev-secret'

export const signToken = (member) =>
  jwt.sign({ id: member.id, name: member.name, isAdmin: member.isAdmin }, SECRET, { expiresIn: '180d' })

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Sign in to view this.' })
  try {
    req.member = jwt.verify(token, SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Session expired — sign in again.' })
  }
}

export function requireAdmin(req, res, next) {
  if (!req.member?.isAdmin) return res.status(403).json({ error: 'Commissioner access only.' })
  next()
}
