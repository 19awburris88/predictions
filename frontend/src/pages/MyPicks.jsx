import { useEffect, useMemo, useState } from 'react'
import {
  Alert, Box, Button, LinearProgress, MenuItem, Paper, Snackbar, Stack, TextField, Typography,
} from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { formatDate } from '../lib/format'
import TeamBadge from '../components/TeamBadge'
import { BRAND } from '../theme'

const GROUP_BLURB = {
  Divisions: 'Eight division winners. One point apiece.',
  Playoffs: 'Both conference titles and the ring.',
  Awards: 'The hardware.',
  'Stat Leaders': 'Who tops the league.',
  Wildcards: 'Records and the first seat to get hot.',
}

export default function MyPicks() {
  const { config } = useSession()
  const [picks, setPicks] = useState({})
  const [saved, setSaved] = useState({})
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    api('/picks/me').then((data) => { setPicks(data); setSaved(data) })
  }, [])

  const categories = config?.categories || []
  const groups = config?.groups || []
  const locked = config?.locked

  const filled = useMemo(() => categories.filter((c) => (picks[c.key] || '').trim()).length, [categories, picks])
  const dirty = useMemo(
    () => categories.some((c) => (picks[c.key] || '') !== (saved[c.key] || '')),
    [categories, picks, saved]
  )

  const set = (key, value) => setPicks((p) => ({ ...p, [key]: value }))

  const save = async () => {
    setBusy(true); setErrors({})
    try {
      const { saved: stored, rejected } = await api('/picks/me', { method: 'PUT', body: { picks } })
      const next = { ...picks }
      Object.keys(next).forEach((k) => { if (!next[k]?.trim()) delete next[k] })
      Object.assign(next, stored)
      setPicks(next); setSaved(next); setErrors(rejected || {})
      setToast(Object.keys(rejected || {}).length ? 'Saved — a couple need another look.' : 'Picks saved.')
    } catch (err) { setToast(err.message) } finally { setBusy(false) }
  }

  if (!config) return null
  const pct = (filled / categories.length) * 100

  return (
    <Stack spacing={3.5}>
      <Paper
        sx={{
          p: { xs: 2.5, md: 3.5 },
          background: 'linear-gradient(140deg, #161C28 0%, #0A0E15 75%)',
          position: 'sticky', top: 76, zIndex: 5,
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} justifyContent="space-between" alignItems={{ md: 'center' }}>
          <Box>
            <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 44 } }}>My Picks</Typography>
            <Typography sx={{ color: 'text.secondary', mt: 0.75, fontSize: 14 }}>
              {locked ? 'Season is underway — these are final.' : `Locks ${formatDate(config.lockAt)}.`}
            </Typography>
          </Box>

          <Stack direction="row" spacing={3} alignItems="center">
            <Box sx={{ minWidth: 190 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 0.75 }}>
                <Typography variant="overline" sx={{ color: 'text.secondary' }}>Filled</Typography>
                <Stack direction="row" spacing={0.5} alignItems="baseline">
                  <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 22, color: filled === categories.length ? BRAND.turf : BRAND.gold }}>
                    {filled}
                  </Typography>
                  <Typography variant="h6" sx={{ fontSize: 13, color: 'text.secondary' }}>/{categories.length}</Typography>
                </Stack>
              </Stack>
              <LinearProgress
                variant="determinate" value={pct}
                color={filled === categories.length ? 'success' : 'primary'}
                sx={{ height: 5, borderRadius: 0, bgcolor: 'rgba(255,255,255,0.07)' }}
              />
            </Box>
            {!locked && (
              <Button variant="contained" size="large" onClick={save} disabled={busy || !dirty} sx={{ px: 3, py: 1.25 }}>
                {busy ? 'Saving…' : dirty ? 'Save' : 'Saved'}
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      {locked && (
        <Alert severity="info" icon={<LockIcon />}>
          Picks locked at kickoff. Head to The Board to see everyone else's.
        </Alert>
      )}

      {groups.map((group) => {
        const inGroup = categories.filter((c) => c.group === group)
        if (!inGroup.length) return null
        return (
          <Paper key={group} sx={{ p: { xs: 2, md: 3 } }}>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
              <Box sx={{ width: 4, height: 26, bgcolor: BRAND.gold }} />
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h3" sx={{ fontSize: 24, lineHeight: 1.1 }}>{group}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>{GROUP_BLURB[group]}</Typography>
              </Box>
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                {inGroup.reduce((s, c) => s + c.points, 0)} pts
              </Typography>
            </Stack>

            <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(4,1fr)' } }}>
              {inGroup.map((c) => (
                <TextField
                  key={c.key}
                  select={c.type === 'team'}
                  fullWidth
                  disabled={locked}
                  label={c.label}
                  value={picks[c.key] || ''}
                  onChange={(e) => set(c.key, e.target.value)}
                  error={Boolean(errors[c.key])}
                  helperText={errors[c.key] || `${c.points} pt${c.points > 1 ? 's' : ''}`}
                  placeholder={c.type === 'person' ? 'Player or coach' : undefined}
                  SelectProps={
                    c.type === 'team'
                      ? {
                          renderValue: (v) =>
                            v ? <TeamBadge team={v} size="sm" /> : <Box sx={{ color: 'text.disabled' }}>No pick</Box>,
                        }
                      : undefined
                  }
                >
                  {c.type === 'team' && [
                    <MenuItem key="__none" value=""><em>No pick</em></MenuItem>,
                    ...c.options.map((t) => (
                      <MenuItem key={t} value={t}><TeamBadge team={t} size="sm" /></MenuItem>
                    )),
                  ]}
                </TextField>
              ))}
            </Box>
          </Paper>
        )
      })}

      <Snackbar
        open={Boolean(toast)} autoHideDuration={3500} onClose={() => setToast(null)}
        message={toast} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Stack>
  )
}
