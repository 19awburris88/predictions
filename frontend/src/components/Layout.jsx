import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  AppBar, Box, Button, Chip, Container, Stack, Toolbar, Typography,
} from '@mui/material'
import { useSession } from '../lib/session'

const links = [
  { to: '/', label: 'Standings', end: true },
  { to: '/picks', label: 'My Picks' },
  { to: '/board', label: 'The Board' },
  { to: '/consensus', label: 'Consensus' },
  { to: '/side-bets', label: 'Side Bets' },
]

export default function Layout() {
  const { member, config, signOut } = useSession()
  const navigate = useNavigate()

  const nav = member?.isAdmin ? [...links, { to: '/admin', label: 'Commissioner' }] : links

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{ bgcolor: 'rgba(12,15,20,0.86)', backdropFilter: 'blur(12px)', borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ gap: 3, flexWrap: 'wrap', py: 1 }}>
            <Stack component={RouterLink} to="/" direction="row" alignItems="center" spacing={1.5} sx={{ textDecoration: 'none' }}>
              <Box sx={{ width: 4, height: 30, bgcolor: 'primary.main', borderRadius: 1 }} />
              <Box>
                <Typography variant="h5" sx={{ color: 'text.primary', lineHeight: 1 }}>
                  The Group Chat
                </Typography>
                <Typography variant="overline" sx={{ color: 'primary.main', lineHeight: 1.4 }}>
                  {config?.season || '2026-27'} NFL Predictions
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={0.5} sx={{ flexGrow: 1, flexWrap: 'wrap' }}>
              {nav.map((l) => (
                <Button
                  key={l.to}
                  component={NavLink}
                  to={l.to}
                  end={l.end}
                  sx={{
                    color: 'text.secondary',
                    px: 1.75,
                    '&.active': { color: 'primary.main', bgcolor: 'rgba(232,178,58,0.10)' },
                  }}
                >
                  {l.label}
                </Button>
              ))}
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Chip
                size="small"
                label={config?.locked ? 'Locked' : 'Picks Open'}
                color={config?.locked ? 'default' : 'primary'}
                variant={config?.locked ? 'outlined' : 'filled'}
              />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>{member?.name}</Typography>
              <Button size="small" onClick={() => { signOut(); navigate('/login') }} sx={{ color: 'text.secondary' }}>
                Sign out
              </Button>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Outlet />
      </Container>
    </Box>
  )
}
