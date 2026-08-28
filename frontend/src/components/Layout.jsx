import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material'
import { useSession } from '../lib/session'
import { BRAND } from '../theme'

const links = [
  { to: '/', label: 'Standings', end: true },
  { to: '/picks', label: 'My Picks' },
  { to: '/board', label: 'The Board' },
  { to: '/consensus', label: 'Consensus' },
  { to: '/side-bets', label: 'Side Bets' },
]

function StatusLight({ locked }) {
  return (
    <Stack direction="row" spacing={0.85} alignItems="center">
      <Box
        sx={{
          width: 7, height: 7, borderRadius: '50%',
          bgcolor: locked ? 'error.main' : 'success.main',
          boxShadow: `0 0 0 3px ${locked ? 'rgba(255,77,90,0.18)' : 'rgba(34,197,94,0.18)'}`,
          animation: locked ? 'none' : 'pulse 2s ease-in-out infinite',
          '@keyframes pulse': {
            '0%,100%': { opacity: 1 },
            '50%': { opacity: 0.35 },
          },
        }}
      />
      <Typography variant="overline" sx={{ color: locked ? 'error.main' : 'success.main' }}>
        {locked ? 'Locked' : 'Open'}
      </Typography>
    </Stack>
  )
}

export default function Layout() {
  const { member, config, signOut } = useSession()
  const navigate = useNavigate()
  const nav = member?.isAdmin ? [...links, { to: '/admin', label: 'Commish' }] : links

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'rgba(6,8,12,0.92)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundImage: `linear-gradient(90deg, ${BRAND.gold} 0%, ${BRAND.gold} 100%)`,
          backgroundSize: '100% 3px',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'top',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ gap: 2, flexWrap: 'wrap', py: 1.25 }}>
            <Stack
              component={RouterLink} to="/" direction="row" alignItems="center" spacing={1.5}
              sx={{ textDecoration: 'none', mr: 1 }}
            >
              <Box
                sx={{
                  px: 1.2, py: 0.55, bgcolor: BRAND.gold, color: '#0A0D12',
                  fontFamily: '"Anton", sans-serif', fontSize: 19, lineHeight: 1,
                  transform: 'skewX(-9deg)', letterSpacing: '0.02em',
                }}
              >
                <Box component="span" sx={{ display: 'block', transform: 'skewX(9deg)' }}>GC</Box>
              </Box>
              <Box>
                <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 17, lineHeight: 1, letterSpacing: '0.01em', color: 'text.primary' }}>
                  THE GROUP CHAT
                </Typography>
                <Typography variant="overline" sx={{ color: 'text.secondary', fontSize: 9.5 }}>
                  {config?.season || '2026-27'} · NFL Predictions
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" spacing={0} sx={{ flexGrow: 1, flexWrap: 'wrap' }}>
              {nav.map((l) => (
                <Button
                  key={l.to}
                  component={NavLink}
                  to={l.to}
                  end={l.end}
                  disableRipple
                  sx={{
                    color: 'text.secondary',
                    px: 1.6,
                    py: 1,
                    borderRadius: 0,
                    borderBottom: '2px solid transparent',
                    '&:hover': { color: 'text.primary', bgcolor: 'transparent' },
                    '&.active': { color: BRAND.gold, borderBottomColor: BRAND.gold },
                  }}
                >
                  {l.label}
                </Button>
              ))}
            </Stack>

            <Stack direction="row" spacing={2} alignItems="center">
              <StatusLight locked={config?.locked} />
              <Box sx={{ width: '1px', height: 22, bgcolor: 'divider' }} />
              <Typography variant="h6" sx={{ fontSize: 14, color: 'text.primary' }}>
                {member?.name}
              </Typography>
              <Button
                size="small" disableRipple
                onClick={() => { signOut(); navigate('/login') }}
                sx={{ color: 'text.secondary', fontSize: 11, minWidth: 0, '&:hover': { color: 'error.main', bgcolor: 'transparent' } }}
              >
                Out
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
