import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box, Button, LinearProgress, Paper, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, Typography,
} from '@mui/material'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { countdown, formatDate, ordinal } from '../lib/format'
import { BRAND } from '../theme'

function ClockBlock({ value, label }) {
  return (
    <Box sx={{ textAlign: 'center' }}>
      <Box
        sx={{
          px: 1.6, py: 1.1, minWidth: 74,
          bgcolor: 'rgba(0,0,0,0.55)',
          border: '1px solid rgba(245,194,68,0.28)',
          borderRadius: '4px',
        }}
      >
        <Typography
          sx={{
            fontFamily: '"Anton", sans-serif', fontSize: 40, lineHeight: 1,
            color: BRAND.gold, fontVariantNumeric: 'tabular-nums',
          }}
        >
          {String(value).padStart(2, '0')}
        </Typography>
      </Box>
      <Typography variant="overline" sx={{ color: 'text.secondary', fontSize: 9 }}>{label}</Typography>
    </Box>
  )
}

function Countdown({ target }) {
  const [left, setLeft] = useState(() => countdown(target))
  useEffect(() => {
    const id = setInterval(() => setLeft(countdown(target)), 30000)
    return () => clearInterval(id)
  }, [target])
  if (!left) return null
  return (
    <Box>
      <Typography variant="overline" sx={{ color: 'text.secondary', display: 'block', mb: 1, textAlign: { xs: 'left', lg: 'right' } }}>
        Picks lock in
      </Typography>
      <Stack direction="row" spacing={1.25}>
        <ClockBlock value={left.days} label="Days" />
        <ClockBlock value={left.hours} label="Hrs" />
        <ClockBlock value={left.minutes} label="Min" />
      </Stack>
    </Box>
  )
}

const PODIUM = [
  { color: BRAND.gold, label: '1st' },
  { color: '#C6CDD8', label: '2nd' },
  { color: '#CD7F32', label: '3rd' },
]

function Podium({ rows, meId }) {
  const top = rows.slice(0, 3)
  if (top.length < 3 || top[0].points === 0) return null
  const order = [top[1], top[0], top[2]]
  const heights = [104, 148, 78]

  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-end" justifyContent="center" sx={{ pt: 2 }}>
      {order.map((row, i) => {
        const place = PODIUM[row.rank - 1] || PODIUM[2]
        return (
          <Box key={row.id} sx={{ flex: 1, maxWidth: 210, textAlign: 'center' }}>
            <Typography
              sx={{
                fontFamily: '"Anton", sans-serif', fontSize: 30, lineHeight: 1,
                color: place.color, fontVariantNumeric: 'tabular-nums',
              }}
            >
              {row.points}
            </Typography>
            <Typography variant="h5" sx={{ fontSize: 15, mt: 0.5, color: row.id === meId ? BRAND.gold : 'text.primary' }}>
              {row.name}
            </Typography>
            <Box
              sx={{
                mt: 1.25, height: heights[i], display: 'grid', placeItems: 'center',
                background: `linear-gradient(180deg, ${place.color}2E 0%, transparent 100%)`,
                borderTop: `3px solid ${place.color}`,
              }}
            >
              <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 26, color: place.color, opacity: 0.75 }}>
                {place.label}
              </Typography>
            </Box>
          </Box>
        )
      })}
    </Stack>
  )
}

export default function Dashboard() {
  const { config, member } = useSession()
  const [board, setBoard] = useState(null)
  const [leaderboard, setLeaderboard] = useState(null)

  useEffect(() => {
    api('/picks/all').then(setBoard).catch(() => {})
    api('/picks/leaderboard').then(setLeaderboard).catch(() => {})
  }, [])

  if (!config) return null
  const locked = config.locked
  const members = board?.members || []
  const done = members.filter((m) => m.filled === m.total).length
  const settled = leaderboard?.settledCategories?.length || 0
  const top = leaderboard?.standings?.[0]
  const leader = top?.points > 0 ? top : null

  return (
    <Stack spacing={4}>
      <Paper
        sx={{
          p: { xs: 3, md: 6 }, position: 'relative', overflow: 'hidden',
          background: `
            radial-gradient(900px 420px at 12% 0%, rgba(245,194,68,0.15), transparent 62%),
            radial-gradient(700px 400px at 90% 10%, rgba(34,197,94,0.10), transparent 60%),
            linear-gradient(160deg, #151B27 0%, #080B11 70%)
          `,
        }}
      >
        {/* Angled gold flash across the corner, straight off a broadcast bumper. */}
        <Box
          sx={{
            position: 'absolute', top: -40, right: -70, width: 220, height: 340,
            background: `linear-gradient(180deg, ${BRAND.gold}22, transparent)`,
            transform: 'rotate(18deg)', pointerEvents: 'none',
          }}
        />
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={5} justifyContent="space-between" alignItems={{ lg: 'center' }}>
          <Box sx={{ position: 'relative' }}>
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
              <Box sx={{ width: 26, height: 3, bgcolor: BRAND.gold }} />
              <Typography variant="overline" sx={{ color: BRAND.gold }}>
                {locked ? 'Season in progress' : 'Picks are open'}
              </Typography>
            </Stack>
            <Typography variant="h1" sx={{ fontSize: { xs: 46, sm: 66, md: 86 } }}>
              {locked ? (
                <>The<br />Standings</>
              ) : (
                <>Get your<br />picks in</>
              )}
            </Typography>
            <Typography sx={{ color: 'text.secondary', mt: 2, maxWidth: 520, fontSize: 15 }}>
              {locked
                ? `${settled} of ${config.categories.length} categories settled. ${config.totalPoints} points on the table.`
                : `Everything locks at kickoff — ${formatDate(config.lockAt)}. Until then nobody sees anyone else's sheet.`}
            </Typography>
            <Stack direction="row" spacing={1.25} sx={{ mt: 3.5 }}>
              <Button component={RouterLink} to="/picks" variant="contained" size="large" sx={{ px: 3, py: 1.3 }}>
                {locked ? 'My picks' : 'Make my picks'}
              </Button>
              <Button
                component={RouterLink} to="/board" size="large"
                sx={{ px: 3, color: 'text.secondary', border: '1px solid', borderColor: 'divider', '&:hover': { color: 'text.primary', borderColor: 'text.secondary' } }}
              >
                The Board
              </Button>
            </Stack>
          </Box>
          {!locked ? (
            <Countdown target={config.lockAt} />
          ) : (
            leader && (
              <Box sx={{ textAlign: { xs: 'left', lg: 'right' }, flexShrink: 0 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                  Out in front
                </Typography>
                <Typography variant="h2" sx={{ fontSize: { xs: 34, md: 44 }, color: BRAND.gold }}>
                  {leader.name}
                </Typography>
                <Stack
                  direction="row" spacing={0.75} alignItems="baseline"
                  justifyContent={{ xs: 'flex-start', lg: 'flex-end' }} sx={{ mt: 0.5 }}
                >
                  <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 30, color: 'text.primary' }}>
                    {leader.points}
                  </Typography>
                  <Typography variant="h6" sx={{ fontSize: 13, color: 'text.secondary' }}>
                    pts · {leader.correct}/{leader.settled} hits
                  </Typography>
                </Stack>
              </Box>
            )
          )}
        </Stack>
      </Paper>

      {locked && leaderboard ? (
        <Paper sx={{ p: { xs: 2, md: 3.5 } }}>
          <Typography variant="h3" sx={{ fontSize: 28, mb: 1 }}>Standings</Typography>
          <Podium rows={leaderboard.standings} meId={member?.id} />
          <Box sx={{ overflowX: 'auto', mt: 3 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width={56} sx={{ color: 'text.secondary' }}>#</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>Member</TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary' }}>Hits</TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary' }}>Pts</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaderboard.standings.map((row) => {
                  const isMe = row.id === member?.id
                  return (
                    <TableRow
                      key={row.id}
                      sx={{
                        bgcolor: isMe ? 'rgba(245,194,68,0.07)' : undefined,
                        borderLeft: isMe ? `3px solid ${BRAND.gold}` : '3px solid transparent',
                        '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' },
                      }}
                    >
                      <TableCell>
                        <Typography variant="h6" sx={{ fontSize: 14, color: row.rank <= 3 ? BRAND.gold : 'text.secondary' }}>
                          {ordinal(row.rank)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="h5" sx={{ fontSize: 16 }}>{row.name}</Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                        {row.correct}/{row.settled || 0}
                      </TableCell>
                      <TableCell align="right">
                        <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 22, color: BRAND.gold, fontVariantNumeric: 'tabular-nums' }}>
                          {row.points}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Box>
        </Paper>
      ) : (
        <Paper sx={{ p: { xs: 2, md: 3.5 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
            <Typography variant="h3" sx={{ fontSize: 28 }}>Who's turned one in</Typography>
            <Stack direction="row" spacing={1} alignItems="baseline">
              <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 28, color: done === members.length ? BRAND.turf : BRAND.gold }}>
                {done}
              </Typography>
              <Typography variant="h6" sx={{ color: 'text.secondary', fontSize: 14 }}>of {members.length} done</Typography>
            </Stack>
          </Stack>

          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' } }}>
            {members.map((m) => {
              const pct = (m.filled / m.total) * 100
              const complete = m.filled === m.total
              const isMe = m.id === member?.id
              return (
                <Box
                  key={m.id}
                  sx={{
                    p: 2, bgcolor: 'rgba(255,255,255,0.018)',
                    borderLeft: `3px solid ${complete ? BRAND.turf : m.filled ? BRAND.gold : 'rgba(255,255,255,0.12)'}`,
                    transition: 'background-color .18s',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.045)' },
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
                    <Typography variant="h5" sx={{ fontSize: 16, color: isMe ? BRAND.gold : 'text.primary' }}>
                      {m.name}{isMe && ' · you'}
                    </Typography>
                    <Typography
                      variant="overline"
                      sx={{ color: complete ? 'success.main' : m.filled ? 'text.secondary' : 'error.main', fontSize: 9.5 }}
                    >
                      {complete ? 'In' : m.filled ? `${m.filled}/${m.total}` : 'Nothing'}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate" value={pct}
                    color={complete ? 'success' : 'primary'}
                    sx={{ height: 4, borderRadius: 0, bgcolor: 'rgba(255,255,255,0.06)' }}
                  />
                </Box>
              )
            })}
          </Box>
        </Paper>
      )}
    </Stack>
  )
}
