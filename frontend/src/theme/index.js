import { createTheme } from '@mui/material/styles'

export const BRAND = {
  gold: '#F5C244',
  turf: '#22C55E',
  chalk: '#FFFFFF',
  field: '#06080C',
  deck: '#111621',
}

// Broadcast graphics: near-black field, chalk-white type, gold for the trophy
// stuff and turf green for anything live or correct.
export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: BRAND.field, paper: BRAND.deck },
    primary: { main: BRAND.gold, contrastText: '#0A0D12' },
    secondary: { main: '#3B9BFF' },
    success: { main: BRAND.turf },
    warning: { main: '#FF9F1C' },
    error: { main: '#FF4D5A' },
    divider: 'rgba(255,255,255,0.10)',
    text: { primary: '#F7F9FC', secondary: '#94A0B4' },
  },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
    // Anton is the score-bug face — huge, tight, unapologetic.
    h1: { fontFamily: '"Anton", sans-serif', fontWeight: 400, letterSpacing: '-0.015em', textTransform: 'uppercase', lineHeight: 0.95 },
    h2: { fontFamily: '"Anton", sans-serif', fontWeight: 400, textTransform: 'uppercase', letterSpacing: '-0.01em', lineHeight: 1 },
    h3: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.01em' },
    h4: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.02em' },
    h5: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' },
    h6: { fontFamily: '"Barlow Condensed", sans-serif', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' },
    overline: { letterSpacing: '0.22em', fontWeight: 700, fontSize: 10.5, lineHeight: 1.6 },
    button: { textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.06em', fontSize: 13 },
  },
  shape: { borderRadius: 4 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          // Faint yard lines running down the page, like turf under the graphics.
          backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.022) 0px, rgba(255,255,255,0.022) 1px, transparent 1px, transparent 120px)`,
          backgroundAttachment: 'fixed',
        },
        '::selection': { background: BRAND.gold, color: '#0A0D12' },
        '::-webkit-scrollbar': { width: 10, height: 10 },
        '::-webkit-scrollbar-track': { background: '#0A0D12' },
        '::-webkit-scrollbar-thumb': { background: '#252C3A', borderRadius: 0 },
        '::-webkit-scrollbar-thumb:hover': { background: '#333C4D' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: BRAND.deck,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 3 },
        containedPrimary: {
          background: `linear-gradient(180deg, ${BRAND.gold} 0%, #E0A92C 100%)`,
          '&:hover': { background: `linear-gradient(180deg, #FFD061 0%, ${BRAND.gold} 100%)` },
        },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 3, fontWeight: 700, letterSpacing: '0.04em' } } },
    MuiTableCell: { styleOverrides: { root: { borderColor: 'rgba(255,255,255,0.08)' } } },
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: 'rgba(255,255,255,0.02)' } } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'uppercase',
          fontWeight: 700,
          letterSpacing: '0.06em',
          fontSize: 12,
          '&.Mui-selected': { backgroundColor: 'rgba(245,194,68,0.16)', color: BRAND.gold },
        },
      },
    },
  },
})

// A hard diagonal cut — the sports-graphics staple for headers and hero panels.
export const SLANT = { clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 22px), 0 100%)' }
