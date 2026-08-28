import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Alert, Box, Button, Chip, LinearProgress, MenuItem, Paper, Snackbar, Stack,
  TextField, Typography,
} from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { formatDate } from '../lib/format'

export default function MyPicks() {
  const { config } = useSession()
  const [picks, setPicks] = useState({})
  const [saved, setSaved] = useState({})
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)
  const loaded = useRef(false)

  useEffect(() => {
    api('/picks/me').then((data) => {
      setPicks(data)
      setSaved(data)
      loaded.current = true
    })
  }, [])

  const categories = config?.categories || []
  const groups = config?.groups || []
  const locked = config?.locked

  const filled = useMemo(
    () => categories.filter((c) => (picks[c.key] || '').trim()).length,
    [categories, picks]
  )
  const dirty = useMemo(
    () => categories.some((c) => (picks[c.key] || '') !== (saved[c.key] || '')),
    [categories, picks, saved]
  )

  const set = (key, value) => setPicks((p) => ({ ...p, [key]: value }))

  const save = async () => {
    setBusy(true)
    setErrors({})
    try {
      const { saved: stored, rejected } = await api('/picks/me', { method: 'PUT', body: { picks } })
      const next = { ...picks }
      Object.keys(next).forEach((k) => { if (!next[k]?.trim()) delete next[k] })
      Object.assign(next, stored)
      setPicks(next)
      setSaved(next)
      setErrors(rejected || {})
      setToast(
        Object.keys(rejected || {}).length
          ? 'Saved, but some picks need another look.'
          : 'Picks saved.'
      )
    } catch (err) {
      setToast(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (!config) return null

  return (
    <Stack spacing={4}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ md: 'flex-end' }}>
        <Box>
          <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 46 } }}>My Picks</Typography>
          <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
            {locked
              ? 'The season is underway — these are final.'
              : `Fill in as many as you want. Everything locks ${formatDate(config.lockAt)}.`}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ minWidth: 200 }}>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Completed</Typography>
              <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>
                {filled}/{categories.length}
              </Typography>
            </Stack>
            <LinearProgress variant="determinate" value={(filled / categories.length) * 100} sx={{ height: 6, borderRadius: 3 }} />
          </Box>
          {!locked && (
            <Button variant="contained" size="large" onClick={save} disabled={busy || !dirty}>
              {busy ? 'Saving…' : dirty ? 'Save picks' : 'Saved'}
            </Button>
          )}
        </Stack>
      </Stack>

      {locked && (
        <Alert severity="info" icon={<LockIcon />}>
          Picks locked at kickoff. Head to The Board to see how everyone else did.
        </Alert>
      )}

      {groups.map((group) => {
        const inGroup = categories.filter((c) => c.group === group)
        if (!inGroup.length) return null
        return (
          <Paper key={group} sx={{ p: { xs: 2, md: 3 } }}>
            <Stack direction="row" alignItems="baseline" spacing={1.5} sx={{ mb: 2.5 }}>
              <Typography variant="h4" sx={{ fontSize: 24 }}>{group}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {inGroup.reduce((s, c) => s + c.points, 0)} pts available
              </Typography>
            </Stack>

            <Box
              sx={{
                display: 'grid',
                gap: 2.5,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
              }}
            >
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
                >
                  {c.type === 'team' && [
                    <MenuItem key="__none" value=""><em>No pick</em></MenuItem>,
                    ...c.options.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>),
                  ]}
                </TextField>
              ))}
            </Box>
          </Paper>
        )
      })}

      {!locked && (
        <Box sx={{ position: 'sticky', bottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <Chip
            label={dirty ? 'Unsaved changes' : 'All changes saved'}
            color={dirty ? 'warning' : 'success'}
            variant="outlined"
            sx={{ bgcolor: 'background.paper' }}
          />
        </Box>
      )}

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3500}
        onClose={() => setToast(null)}
        message={toast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Stack>
  )
}
