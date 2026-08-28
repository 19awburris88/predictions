import { createTheme } from '@mui/material/styles'

// Broadcast-graphics palette: charcoal field, brass accent, chalk type.
export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: '#0C0F14', paper: '#141922' },
    primary: { main: '#E8B23A', contrastText: '#0C0F14' },
    secondary: { main: '#4AA8FF' },
    success: { main: '#3DD68C' },
    error: { main: '#F2555A' },
    divider: 'rgba(255,255,255,0.09)',
    text: { primary: '#F2F4F8', secondary: '#98A2B3' },
  },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
    h1: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, letterSpacing: '-0.01em', textTransform: 'uppercase' },
    h2: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.01em' },
    h3: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, textTransform: 'uppercase' },
    h4: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 600, textTransform: 'uppercase' },
    h5: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' },
    h6: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' },
    overline: { letterSpacing: '0.18em', fontWeight: 600, fontSize: 11 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none', border: '1px solid rgba(255,255,255,0.07)' } } },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTableCell: { styleOverrides: { root: { borderColor: 'rgba(255,255,255,0.07)' } } },
  },
})
