import { Box, Stack, Typography } from '@mui/material'
import { alpha, onTeamColor, teamAbbr, teamColor, teamInfo } from '../data/teams'

// A club's abbreviation in its own colors — the fastest way to read a board of
// picks without a wall of identical text.
export default function TeamBadge({ team, size = 'md', showName = true, dim = false }) {
  if (!team) return <Typography sx={{ color: 'text.disabled' }}>—</Typography>

  const info = teamInfo(team)
  if (!info) return <Typography variant="body2">{team}</Typography>

  const color = teamColor(team)
  const dims = {
    sm: { box: 26, font: 10, name: 12 },
    md: { box: 32, font: 11.5, name: 13.5 },
    lg: { box: 44, font: 15, name: 17 },
  }[size]

  return (
    <Stack direction="row" spacing={1.15} alignItems="center" sx={{ opacity: dim ? 0.45 : 1, minWidth: 0 }}>
      <Box
        sx={{
          width: dims.box,
          height: dims.box,
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          bgcolor: color,
          color: onTeamColor(team),
          borderRadius: '3px',
          // A slim bar of the club's other color, like a helmet stripe.
          boxShadow: `inset 0 -3px 0 ${alpha(info.secondary === color ? info.primary : info.secondary, 0.85)}`,
          fontFamily: '"Barlow Condensed", sans-serif',
          fontWeight: 700,
          fontSize: dims.font,
          letterSpacing: '0.03em',
          lineHeight: 1,
        }}
      >
        {teamAbbr(team)}
      </Box>
      {showName && (
        <Typography
          sx={{
            fontFamily: '"Barlow Condensed", sans-serif',
            fontWeight: 700,
            textTransform: 'uppercase',
            fontSize: dims.name,
            letterSpacing: '0.02em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {team}
        </Typography>
      )}
    </Stack>
  )
}
