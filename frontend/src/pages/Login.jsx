import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  Alert, Box, Button, Container, MenuItem, Paper, Stack, TextField, Typography,
} from '@mui/material'
import { api } from '../lib/api'
import { useSession } from '../lib/session'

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
    setBusy(true)
    setError(null)
    try {
      const { token, member } = await api('/auth/login', { method: 'POST', body: { memberId, pin, passcode } })
      signIn(token, member)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 }}>
      <Container maxWidth="xs" disableGutters>
        <Stack spacing={1} sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            {config?.season || '2026-27'} Season
          </Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: 42, sm: 54 } }}>
            The Group Chat
          </Typography>
          <Typography variant="h4" sx={{ color: 'text.secondary', fontSize: 22 }}>
            NFL Predictions
          </Typography>
        </Stack>

        <Paper sx={{ p: 3 }}>
          <Stack component="form" onSubmit={submit} spacing={2.5}>
            <TextField
              select fullWidth required label="Who are you?" value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
            >
              {members.map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  {m.name}{!m.claimed && ' — new'}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth required label="Group passcode" value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              helperText="The one Austin dropped in the chat."
            />

            <TextField
              fullWidth required label={selected && !selected.claimed ? 'Create a PIN' : 'Your PIN'}
              value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
              type="password" inputMode="numeric"
              helperText={
                selected && !selected.claimed
                  ? '4-8 digits. This locks your picks to you — remember it.'
                  : '4-8 digits.'
              }
            />

            {error && <Alert severity="error">{error}</Alert>}

            <Button type="submit" variant="contained" size="large" disabled={busy || !memberId}>
              {busy ? 'Checking…' : selected && !selected.claimed ? 'Claim my spot' : 'Sign in'}
            </Button>
          </Stack>
        </Paper>

        <Typography variant="caption" sx={{ display: 'block', mt: 2, textAlign: 'center', color: 'text.secondary' }}>
          Name missing? Ask the commissioner to add you.
        </Typography>
      </Container>
    </Box>
  )
}
