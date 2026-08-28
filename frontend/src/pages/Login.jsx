import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Container, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { BRAND } from '../theme'

export default function Login() {
  const { isAuthed, signIn, config } = useSession()
  const navigate = useNavigate()
  const [members, setMembers] = useState([])
  const [memberId, setMemberId] = useState('')
  const [pin, setPin] = useState('')
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => { api('/auth/members').then(setMembers).catch(() => {}) }, [])
  if (isAuthed) return <Navigate to="/" replace />

  const selected = members.find((m) => m.id === memberId)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      const { token, member } = await api('/auth/login', { method: 'POST', body: { memberId, pin, passcode } })
      signIn(token, member)
      navigate('/')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2, py: 6,
        // Stadium-light glow bleeding in from the top corners.
        background: `
          radial-gradient(900px 500px at 15% -10%, rgba(245,194,68,0.13), transparent 60%),
          radial-gradient(800px 500px at 85% -5%, rgba(34,197,94,0.10), transparent 60%)
        `,
      }}
    >
      <Container maxWidth="xs" disableGutters>
        <Stack spacing={0.5} sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="overline" sx={{ color: BRAND.gold }}>
            {config?.season || '2026-27'} Season
          </Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: 54, sm: 68 } }}>
            The Group<br />Chat
          </Typography>
          <Box sx={{ height: 3, width: 64, bgcolor: BRAND.gold, mx: 'auto', my: 1.5 }} />
          <Typography variant="h5" sx={{ color: 'text.secondary', fontSize: 15 }}>
            NFL Predictions
          </Typography>
        </Stack>

        <Paper sx={{ p: 3 }}>
          <Stack component="form" onSubmit={submit} spacing={2.5}>
            <TextField select fullWidth required label="Who are you?" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              {members.map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ width: '100%' }}>
                    <Typography sx={{ flexGrow: 1 }}>{m.name}</Typography>
                    {!m.claimed && (
                      <Typography variant="overline" sx={{ color: BRAND.gold, fontSize: 9 }}>New</Typography>
                    )}
                  </Stack>
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth required label="Group passcode" value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              helperText="The one Austin dropped in the chat."
            />

            <TextField
              fullWidth required type="password" inputMode="numeric"
              label={selected && !selected.claimed ? 'Create a PIN' : 'Your PIN'}
              value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
              helperText={selected && !selected.claimed ? '4-8 digits. Remember it — it locks your picks to you.' : '4-8 digits.'}
            />

            {error && <Alert severity="error">{error}</Alert>}

            <Button type="submit" variant="contained" size="large" disabled={busy || !memberId} sx={{ py: 1.35 }}>
              {busy ? 'Checking…' : selected && !selected.claimed ? "I'm in" : 'Sign in'}
            </Button>
          </Stack>
        </Paper>

        <Typography variant="caption" sx={{ display: 'block', mt: 2.5, textAlign: 'center', color: 'text.secondary' }}>
          Name missing? Ask the commissioner to add you.
        </Typography>
      </Container>
    </Box>
  )
}
