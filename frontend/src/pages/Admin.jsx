import { useEffect, useState } from 'react'
import {
  Alert, Box, Button, Divider, MenuItem, Paper, Snackbar, Stack, TextField, Typography,
} from '@mui/material'
import { api } from '../lib/api'
import { useSession } from '../lib/session'

// Datetime-local inputs want a local, second-less ISO string.
const toLocalInput = (iso) => {
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function Admin() {
  const { config, refreshConfig } = useSession()
  const [results, setResults] = useState({})
  const [lockAt, setLockAt] = useState('')
  const [newMember, setNewMember] = useState('')
  const [members, setMembers] = useState([])
  const [toast, setToast] = useState(null)

  const loadMembers = () => api('/auth/members').then(setMembers).catch(() => {})

  useEffect(() => {
    api('/admin/results')
      .then((rows) => setResults(Object.fromEntries(rows.map((r) => [r.categoryKey, r.value]))))
      .catch(() => {})
    loadMembers()
  }, [])

  useEffect(() => { if (config?.lockAt) setLockAt(toLocalInput(config.lockAt)) }, [config?.lockAt])

  if (!config) return null

  const saveResult = async (key, value) => {
    setResults((r) => ({ ...r, [key]: value }))
    try {
      await api(`/admin/results/${key}`, { method: 'PUT', body: { value } })
      setToast(value ? 'Result recorded.' : 'Result cleared.')
    } catch (err) {
      setToast(err.message)
    }
  }

  const saveLock = async () => {
    try {
      await api('/admin/settings', { method: 'PUT', body: { lockAt: new Date(lockAt).toISOString() } })
      refreshConfig()
      setToast('Lock time updated.')
    } catch (err) { setToast(err.message) }
  }

  const addMember = async () => {
    try {
      await api('/admin/members', { method: 'POST', body: { name: newMember } })
      setNewMember('')
      loadMembers()
      setToast('Member added.')
    } catch (err) { setToast(err.message) }
  }

  const resetPin = async (id, name) => {
    try {
      await api(`/admin/members/${id}/reset-pin`, { method: 'POST' })
      loadMembers()
      setToast(`${name} can set a new PIN now.`)
    } catch (err) { setToast(err.message) }
  }

  return (
    <Stack spacing={4}>
      <Box>
        <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 52 } }}>Commissioner</Typography>
        <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
          Record what actually happened and the standings update themselves.
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h3" sx={{ fontSize: 26, mb: 2.5 }}>Season settings</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <TextField
            type="datetime-local" label="Picks lock at" value={lockAt}
            onChange={(e) => setLockAt(e.target.value)}
            InputLabelProps={{ shrink: true }} sx={{ minWidth: 260 }}
          />
          <Button variant="contained" onClick={saveLock}>Update lock time</Button>
          <Typography variant="body2" sx={{ color: config.locked ? 'error.main' : 'success.main' }}>
            {config.locked ? 'Picks are locked' : 'Picks are open'}
          </Typography>
        </Stack>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h3" sx={{ fontSize: 26, mb: 0.75 }}>Results</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
          Leave blank until a category is decided. Player names match loosely, so "Stingley Jr" also
          credits anyone who wrote "Stingly".
        </Typography>

        {config.groups.map((group) => {
          const inGroup = config.categories.filter((c) => c.group === group)
          return (
            <Box key={group} sx={{ mb: 3.5 }}>
              <Typography variant="overline" sx={{ color: 'primary.main' }}>{group}</Typography>
              <Divider sx={{ mb: 2, mt: 0.5 }} />
              <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(4,1fr)' } }}>
                {inGroup.map((c) => (
                  <TextField
                    key={c.key}
                    select={c.type === 'team'}
                    label={c.label}
                    value={results[c.key] || ''}
                    onChange={(e) => saveResult(c.key, e.target.value)}
                    onBlur={c.type === 'person' ? (e) => saveResult(c.key, e.target.value) : undefined}
                    placeholder={c.type === 'person' ? 'Actual winner' : undefined}
                    helperText={`${c.points} pt`}
                  >
                    {c.type === 'team' && [
                      <MenuItem key="__none" value=""><em>Not decided</em></MenuItem>,
                      ...c.options.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>),
                    ]}
                  </TextField>
                ))}
              </Box>
            </Box>
          )
        })}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h3" sx={{ fontSize: 26, mb: 2.5 }}>Members</Typography>
        <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
          <TextField
            size="small" label="Add someone" value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && newMember.trim() && addMember()}
          />
          <Button variant="outlined" onClick={addMember} disabled={!newMember.trim()}>Add</Button>
        </Stack>
        <Alert severity="info" sx={{ mb: 2 }}>
          Reset a PIN if someone gets locked out — they'll set a new one next sign-in.
        </Alert>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(3,1fr)' } }}>
          {members.map((m) => (
            <Stack
              key={m.id} direction="row" justifyContent="space-between" alignItems="center"
              sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
            >
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{m.name}</Typography>
                <Typography variant="caption" sx={{ color: m.claimed ? 'success.main' : 'text.secondary' }}>
                  {m.claimed ? 'PIN set' : 'Not signed in yet'}
                </Typography>
              </Box>
              {m.claimed && (
                <Button size="small" onClick={() => resetPin(m.id, m.name)} sx={{ color: 'text.secondary' }}>
                  Reset PIN
                </Button>
              )}
            </Stack>
          ))}
        </Box>
      </Paper>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Stack>
  )
}
