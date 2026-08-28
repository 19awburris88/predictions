import { useEffect, useState } from 'react'
import {
  Alert, Box, LinearProgress, Paper, Stack, Typography,
} from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { formatDate } from '../lib/format'

export default function Consensus() {
  const { config } = useSession()
  const [rows, setRows] = useState(null)
  const [locked, setLocked] = useState(false)

  useEffect(() => {
    api('/picks/consensus')
      .then(setRows)
      .catch((err) => setLocked(err.status === 423))
  }, [])

  if (!config) return null

  if (locked || !config.locked) {
    return (
      <Stack spacing={3}>
        <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 46 } }}>Consensus</Typography>
        <Alert severity="info" icon={<LockIcon />}>
          The room's opinion unlocks at kickoff — {formatDate(config.lockAt)}.
        </Alert>
      </Stack>
    )
  }
  if (!rows) return null

  const total = (row) => row.tally.reduce((s, t) => s + t.count, 0)

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 46 } }}>Consensus</Typography>
        <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
          What the group actually thinks — and who went out on a limb.
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' } }}>
        {rows.map((row) => {
          const votes = total(row)
          return (
            <Paper key={row.key} sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontSize: 16 }}>{row.label}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{votes} picks</Typography>
              </Stack>

              {row.tally.length === 0 && (
                <Typography variant="body2" sx={{ color: 'text.disabled' }}>Nobody picked this one.</Typography>
              )}

              <Stack spacing={1.5}>
                {row.tally.map((t) => {
                  const pct = votes ? (t.count / votes) * 100 : 0
                  const isResult = row.result && t.value.toLowerCase() === row.result.toLowerCase()
                  return (
                    <Box key={t.value}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography variant="body2" sx={{ fontWeight: isResult ? 700 : 500, color: isResult ? 'success.main' : 'text.primary' }}>
                          {t.value}{t.count === 1 && ' 🎯'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {t.count} · {Math.round(pct)}%
                        </Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate" value={pct}
                        color={isResult ? 'success' : 'primary'}
                        sx={{ height: 5, borderRadius: 3 }}
                      />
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
