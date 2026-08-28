import { useEffect, useState } from 'react'
import { Alert, Box, Paper, Stack, Typography } from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { formatDate } from '../lib/format'
import TeamBadge from '../components/TeamBadge'
import { alpha, teamColor, teamInfo } from '../data/teams'
import { BRAND } from '../theme'

export default function Consensus() {
  const { config } = useSession()
  const [rows, setRows] = useState(null)
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    api('/picks/consensus').then(setRows).catch((err) => setLocked(err.status === 423))
  }, [])

  if (!config) return null

  if (locked || !config.locked) {
    return (
      <Stack spacing={3}>
        <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 52 } }}>Consensus</Typography>
        <Alert severity="info" icon={<LockIcon />}>
          The room's opinion unlocks at kickoff — {formatDate(config.lockAt)}.
        </Alert>
      </Stack>
    )
  }
  if (!rows) return null

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 52 } }}>Consensus</Typography>
        <Typography sx={{ color: 'text.secondary', mt: 0.75 }}>
          What the room thinks — and who went out on a limb.
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' } }}>
        {rows.map((row) => {
          const votes = row.tally.reduce((s, t) => s + t.count, 0)
          return (
            <Paper key={row.key} sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.25 }}>
                <Typography variant="h3" sx={{ fontSize: 18 }}>{row.label}</Typography>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>{votes} in</Typography>
              </Stack>

              {row.tally.length === 0 && (
                <Typography variant="body2" sx={{ color: 'text.disabled' }}>Nobody touched this one.</Typography>
              )}

              <Stack spacing={1.5}>
                {row.tally.map((t) => {
                  const pct = votes ? (t.count / votes) * 100 : 0
                  const isResult = row.result && t.value.toLowerCase() === row.result.toLowerCase()
                  const isTeam = Boolean(teamInfo(t.value))
                  // Bars take the club's colour so a category reads at a glance.
                  const barColor = isResult ? BRAND.turf : isTeam ? teamColor(t.value) : BRAND.gold
                  const lone = t.count === 1

                  return (
                    <Box key={t.value}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.6 }}>
                        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
                          {isTeam ? (
                            <TeamBadge team={t.value} size="sm" />
                          ) : (
                            <Typography variant="body2" sx={{ fontWeight: 600, color: isResult ? 'success.main' : 'text.primary' }}>
                              {t.value}
                            </Typography>
                          )}
                          {lone && (
                            <Typography variant="overline" sx={{ color: BRAND.gold, fontSize: 8.5 }}>Lone</Typography>
                          )}
                        </Stack>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                          {t.count} · {Math.round(pct)}%
                        </Typography>
                      </Stack>
                      <Box sx={{ height: 6, bgcolor: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                        <Box
                          sx={{
                            height: '100%', width: `${pct}%`,
                            background: `linear-gradient(90deg, ${alpha(barColor, 0.65)}, ${barColor})`,
                            transition: 'width .5s cubic-bezier(.4,0,.2,1)',
                          }}
                        />
                      </Box>
                    </Box>
                  )
                })}
              </Stack>
            </Paper>
          )
        })}
      </Box>
    </Stack>
  )
}
