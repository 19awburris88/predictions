import { useEffect, useState } from 'react'
import {
  Alert, Box, Chip, Paper, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, Typography,
} from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { formatDate } from '../lib/format'

export default function Board() {
  const { config, member } = useSession()
  const [board, setBoard] = useState(null)
  const [results, setResults] = useState({})

  useEffect(() => {
    api('/picks/all').then(setBoard).catch(() => {})
    api('/picks/consensus')
      .then((rows) => setResults(Object.fromEntries(rows.map((r) => [r.key, r.result]))))
      .catch(() => {})
  }, [])

  if (!config || !board) return null

  if (!board.locked) {
    return (
      <Stack spacing={3}>
        <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 46 } }}>The Board</Typography>
        <Alert severity="info" icon={<LockIcon />}>
          Everyone's picks stay sealed until kickoff — {formatDate(config.lockAt)}. No copying off each
          other's sheet.
        </Alert>
      </Stack>
    )
  }

  const categories = config.categories

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" sx={{ fontSize: { xs: 34, md: 46 } }}>The Board</Typography>
        <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
          Every pick from every member. Green is a hit, struck-through is a miss.
        </Typography>
      </Box>

      <Paper sx={{ p: 0, overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 1100 }}>
            <TableHead>
              <TableRow>
                <TableCell
                  sx={{
                    position: 'sticky', left: 0, zIndex: 3, bgcolor: 'background.paper',
                    minWidth: 190, borderRight: '1px solid', borderColor: 'divider',
                  }}
                >
                  Category
                </TableCell>
                <TableCell sx={{ minWidth: 130 }}>Actual</TableCell>
                {board.members.map((m) => (
                  <TableCell key={m.id} sx={{ minWidth: 120, fontWeight: m.id === member?.id ? 700 : 500 }}>
                    {m.name}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((c) => (
                <TableRow key={c.key} hover>
                  <TableCell
                    sx={{
                      position: 'sticky', left: 0, zIndex: 2, bgcolor: 'background.paper',
                      borderRight: '1px solid', borderColor: 'divider',
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.label}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>{c.points} pt</Typography>
                  </TableCell>
                  <TableCell>
                    {results[c.key]
                      ? <Chip size="small" label={results[c.key]} color="primary" />
                      : <Typography variant="caption" sx={{ color: 'text.secondary' }}>TBD</Typography>}
                  </TableCell>
                  {board.members.map((m) => {
                    const value = m.picks?.[c.key]
                    const grade = m.grades?.[c.key]
                    return (
                      <TableCell key={m.id}>
                        {value ? (
                          <Typography
                            variant="body2"
                            sx={{
                              color: grade === true ? 'success.main' : grade === false ? 'text.secondary' : 'text.primary',
                              textDecoration: grade === false ? 'line-through' : 'none',
                              fontWeight: grade === true ? 700 : 400,
                            }}
                          >
                            {value}
                          </Typography>
                        ) : (
                          <Typography variant="body2" sx={{ color: 'text.disabled' }}>—</Typography>
                        )}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Paper>
    </Stack>
  )
}
