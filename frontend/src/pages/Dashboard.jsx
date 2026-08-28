import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box, Button, Chip, LinearProgress, Paper, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, Typography,
} from '@mui/material'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { countdown, formatDate, ordinal } from '../lib/format'

function Countdown({ target }) {
  const [left, setLeft] = useState(() => countdown(target))
  useEffect(() => {
    const id = setInterval(() => setLeft(countdown(target)), 30000)
    return () => clearInterval(id)
  }, [target])
  if (!left) return null
  const units = [
    { value: left.days, label: 'Days' },
    { value: left.hours, label: 'Hours' },
    { value: left.minutes, label: 'Mins' },
  ]
  return (
    <Stack direction="row" spacing={2}>
      {units.map((u) => (
        <Box key={u.label} sx={{ textAlign: 'center', minWidth: 68 }}>
          <Typography variant="h2" sx={{ fontSize: 44, color: 'primary.main', lineHeight: 1 }}>
            {String(u.value).padStart(2, '0')}
          </Typography>
          <Typography variant="overline" sx={{ color: 'text.secondary' }}>{u.label}</Typography>
        </Box>
      ))}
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

  return (
    <Stack spacing={4}>
      <Paper sx={{ p: { xs: 3, md: 5 }, background: 'linear-gradient(135deg, #171D28 0%, #0F131A 60%)' }}>
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={4} justifyContent="space-between" alignItems={{ lg: 'center' }}>
          <Box>
            <Typography variant="overline" sx={{ color: 'primary.main' }}>
              {locked ? 'Season in progress' : 'Picks are open'}
            </Typography>
            <Typography variant="h1" sx={{ fontSize: { xs: 40, md: 64 }, mt: 0.5 }}>
              {locked ? 'The Standings' : 'Get your picks in'}
            </Typography>
            <Typography sx={{ color: 'text.secondary', mt: 1, maxWidth: 560 }}>
              {locked
                ? `${settled} of ${config.categories.length} categories settled. ${config.totalPoints} points on the table.`
                : `Everything locks at kickoff — ${formatDate(config.lockAt)}. Until then nobody can see anyone else's sheet.`}
            </Typography>
            <Stack direction="row" spacing={1.5} sx={{ mt: 3 }}>
              <Button component={RouterLink} to="/picks" variant="contained" size="large">
                {locked ? 'Review my picks' : 'Make my picks'}
              </Button>
              <Button component={RouterLink} to="/board" size="large" sx={{ color: 'text.secondary' }}>
                The Board
              </Button>
            </Stack>
          </Box>
          {!locked && <Countdown target={config.lockAt} />}
        </Stack>
      </Paper>

      {locked && leaderboard ? (
        <Paper sx={{ p: { xs: 2, md: 3 } }}>
          <Typography variant="h4" sx={{ fontSize: 24, mb: 2 }}>Standings</Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width={60}>#</TableCell>
                  <TableCell>Member</TableCell>
                  <TableCell align="right">Correct</TableCell>
                  <TableCell align="right">Points</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leaderboard.standings.map((row) => (
                  <TableRow key={row.id} sx={{ bgcolor: row.id === member?.id ? 'rgba(232,178,58,0.07)' : undefined }}>
                    <TableCell sx={{ color: row.rank <= 3 ? 'primary.main' : 'text.secondary', fontWeight: 700 }}>
                      {ordinal(row.rank)}
                    </TableCell>
                    <TableCell sx={{ fontWeight: row.id === member?.id ? 700 : 500 }}>{row.name}</TableCell>
                    <TableCell align="right" sx={{ color: 'text.secondary' }}>
                      {row.correct}/{row.settled || 0}
                    </TableCell>
                    <TableCell align="right">
                      <Typography component="span" sx={{ fontWeight: 700, fontSize: 18, color: 'primary.main' }}>
                        {row.points}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Paper>
      ) : (
        <Paper sx={{ p: { xs: 2, md: 3 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 2.5 }}>
            <Typography variant="h4" sx={{ fontSize: 24 }}>Who's turned in a sheet</Typography>
            <Chip size="small" label={`${done}/${members.length} complete`} color={done === members.length ? 'success' : 'default'} variant="outlined" />
          </Stack>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' } }}>
            {members.map((m) => {
              const pct = (m.filled / m.total) * 100
              const complete = m.filled === m.total
              return (
                <Box key={m.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography sx={{ fontWeight: m.id === member?.id ? 700 : 500 }}>
                      {m.name}{m.id === member?.id && ' (you)'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: complete ? 'success.main' : m.filled ? 'text.secondary' : 'error.main' }}>
                      {complete ? 'Done' : m.filled ? `${m.filled}/${m.total}` : 'Nothing yet'}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate" value={pct}
                    color={complete ? 'success' : 'primary'}
                    sx={{ height: 5, borderRadius: 3 }}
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
