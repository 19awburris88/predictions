import { useEffect, useState } from 'react'
import {
  Alert, Box, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from '@mui/material'
import CheckIcon from '@mui/icons-material/Check'
import LockIcon from '@mui/icons-material/Lock'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { formatDate } from '../lib/format'
import TeamBadge from '../components/TeamBadge'
import { teamInfo } from '../data/teams'
import { BRAND } from '../theme'

function Cell({ value, grade }) {
  if (!value) return <Typography sx={{ color: 'text.disabled' }}>—</Typography>

  const isTeam = Boolean(teamInfo(value))
  const hit = grade === true
  const miss = grade === false

  return (
    <Stack direction="row" spacing={0.75} alignItems="center">
      {hit && <CheckIcon sx={{ fontSize: 15, color: 'success.main', flexShrink: 0 }} />}
      {isTeam ? (
        <TeamBadge team={value} size="sm" dim={miss} />
      ) : (
        <Typography
          variant="body2"
          sx={{
            color: hit ? 'success.main' : miss ? 'text.disabled' : 'text.primary',
            textDecoration: miss ? 'line-through' : 'none',
            fontWeight: hit ? 700 : 500,
            whiteSpace: 'nowrap',
          }}
        >
          {value}
        </Typography>
      )}
    </Stack>
  )
}

export default function Board() {
  const { config, member } = useSession()
  const [board, setBoard] = useState(null)
  const [results, setResults] = useState({})

  useEffect(() => {
    api('/picks/all').then(setBoard).catch(() => {})
    api('/picks/consensus')
      .then((rows) => setResults(Object.fromEntries(rows.map((r) => [r.key, r.result]))))
      .catch(() => {})
  }, [])

  if (!config || !board) return null

  if (!board.locked) {
    return (
      <Stack spacing={3}>
        <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 52 } }}>The Board</Typography>
        <Alert severity="info" icon={<LockIcon />}>
          Sealed until kickoff — {formatDate(config.lockAt)}. No peeking at anyone else's sheet.
        </Alert>
      </Stack>
    )
  }

  const stickyCol = {
    position: 'sticky', left: 0, zIndex: 2,
    bgcolor: BRAND.deck, borderRight: '1px solid', borderColor: 'divider',
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 52 } }}>The Board</Typography>
        <Typography sx={{ color: 'text.secondary', mt: 0.75 }}>
          Every pick from every member. Checked is a hit, faded is a miss.
        </Typography>
      </Box>

      <Paper sx={{ overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 1200 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.03)' }}>
                <TableCell sx={{ ...stickyCol, zIndex: 3, minWidth: 200 }}>
                  <Typography variant="overline" sx={{ color: 'text.secondary' }}>Category</Typography>
                </TableCell>
                <TableCell sx={{ minWidth: 140 }}>
                  <Typography variant="overline" sx={{ color: BRAND.gold }}>Actual</Typography>
                </TableCell>
                {board.members.map((m) => (
                  <TableCell key={m.id} sx={{ minWidth: 130 }}>
                    <Typography variant="h6" sx={{ fontSize: 13, color: m.id === member?.id ? BRAND.gold : 'text.primary' }}>
                      {m.name}
                    </Typography>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {config.categories.map((c) => (
                <TableRow key={c.key} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.025)' } }}>
                  <TableCell sx={stickyCol}>
                    <Typography variant="h5" sx={{ fontSize: 14 }}>{c.label}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{c.points} pt</Typography>
                  </TableCell>
                  <TableCell sx={{ bgcolor: 'rgba(245,194,68,0.05)' }}>
                    {results[c.key]
                      ? <Cell value={results[c.key]} grade={null} />
                      : <Typography variant="caption" sx={{ color: 'text.disabled' }}>TBD</Typography>}
                  </TableCell>
                  {board.members.map((m) => (
                    <TableCell key={m.id}>
                      <Cell value={m.picks?.[c.key]} grade={m.grades?.[c.key]} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Paper>
    </Stack>
  )
}
