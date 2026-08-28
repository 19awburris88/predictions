import { useEffect, useMemo, useState } from 'react'
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, MenuItem, Paper, Snackbar, Stack, TextField, ToggleButton,
  ToggleButtonGroup, Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { api } from '../lib/api'
import { useSession } from '../lib/session'
import { BRAND } from '../theme'

const STAKE_TYPES = [
  { value: 'money', label: 'Money', emoji: '💵' },
  { value: 'booze', label: 'Bottle', emoji: '🥃' },
  { value: 'other', label: 'Other', emoji: '🤝' },
]

const STATUS_META = {
  proposed: { label: 'Pending', color: 'warning' },
  active: { label: 'Live', color: 'primary' },
  settled: { label: 'Settled', color: 'success' },
  declined: { label: 'Declined', color: 'default' },
  void: { label: 'Pulled', color: 'default' },
}

function BetCard({ bet, me, onAction }) {
  const meta = STATUS_META[bet.status] || STATUS_META.void
  const stake = STAKE_TYPES.find((s) => s.value === bet.stakeType) || STAKE_TYPES[2]
  const isMine = bet.proposer.id === me.id || bet.opponent.id === me.id
  const other = bet.proposer.id === me.id ? bet.opponent : bet.proposer

  const iClaimed = bet.claimedById === me.id
  const theyClaimed = bet.claimedById && bet.claimedById !== me.id
  const claimedName =
    bet.claimedWinnerId === bet.proposer.id ? bet.proposer.name : bet.opponent.name

  const winnerName =
    bet.winnerId === bet.proposer.id ? bet.proposer.name : bet.winnerId ? bet.opponent.name : null

  return (
    <Paper sx={{ p: 2.5, borderColor: isMine ? 'rgba(232,178,58,0.35)' : undefined }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ fontSize: 17, color: bet.winnerId === bet.proposer.id ? 'success.main' : 'text.primary' }}>
            {bet.proposer.name}
          </Typography>
          <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 12, color: 'text.secondary', letterSpacing: '0.06em' }}>
            VS
          </Typography>
          <Typography variant="h5" sx={{ fontSize: 17, color: bet.winnerId === bet.opponent.id ? 'success.main' : 'text.primary' }}>
            {bet.opponent.name}
          </Typography>
        </Stack>
        <Chip size="small" label={meta.label} color={meta.color} variant={bet.status === 'settled' ? 'filled' : 'outlined'} />
      </Stack>

      <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary', lineHeight: 1.55 }}>{bet.terms}</Typography>

      <Stack
        direction="row" spacing={1.25} alignItems="center"
        sx={{ mb: 2, py: 1, px: 1.5, bgcolor: 'rgba(245,194,68,0.07)', borderLeft: `3px solid ${BRAND.gold}` }}
      >
        <Typography sx={{ fontSize: 17 }}>{stake.emoji}</Typography>
        <Typography variant="h5" sx={{ fontSize: 15, color: BRAND.gold }}>{bet.stake}</Typography>
      </Stack>

      {bet.status === 'settled' && (
        <Alert severity="success" sx={{ py: 0.25 }}>
          <strong>{winnerName}</strong> collects.
        </Alert>
      )}

      {bet.status === 'active' && theyClaimed && isMine && (
        <Alert severity="warning" sx={{ py: 0.25, mb: 1.5 }}>
          {other.name} says <strong>{claimedName}</strong> won. Agree to settle it.
        </Alert>
      )}
      {bet.status === 'active' && iClaimed && (
        <Alert severity="info" sx={{ py: 0.25, mb: 1.5 }}>
          You called it for <strong>{claimedName}</strong> — waiting on {other.name}.
        </Alert>
      )}

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {bet.status === 'proposed' && bet.opponent.id === me.id && (
          <>
            <Button size="small" variant="contained" onClick={() => onAction(bet, 'respond', { accept: true })}>
              Take the bet
            </Button>
            <Button size="small" onClick={() => onAction(bet, 'respond', { accept: false })} sx={{ color: 'text.secondary' }}>
              Pass
            </Button>
          </>
        )}
        {bet.status === 'proposed' && bet.proposer.id === me.id && (
          <>
            <Typography variant="caption" sx={{ color: 'text.secondary', alignSelf: 'center', mr: 1 }}>
              Waiting on {bet.opponent.name}
            </Typography>
            <Button size="small" onClick={() => onAction(bet, 'void')} sx={{ color: 'text.secondary' }}>
              Pull it
            </Button>
          </>
        )}
        {bet.status === 'active' && (isMine || me.isAdmin) && (
          <>
            <Typography variant="caption" sx={{ color: 'text.secondary', alignSelf: 'center', mr: 0.5 }}>
              Winner:
            </Typography>
            {[bet.proposer, bet.opponent].map((p) => (
              <Button
                key={p.id} size="small"
                variant={bet.claimedWinnerId === p.id ? 'contained' : 'outlined'}
                onClick={() => onAction(bet, 'claim', { winnerId: p.id })}
              >
                {p.name}
              </Button>
            ))}
          </>
        )}
      </Stack>
    </Paper>
  )
}

export default function SideBets() {
  const { member } = useSession()
  const [data, setData] = useState(null)
  const [members, setMembers] = useState([])
  const [filter, setFilter] = useState('mine')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ opponentId: '', terms: '', stake: '', stakeType: 'money' })
  const [toast, setToast] = useState(null)

  const load = () => api('/bets').then(setData).catch(() => {})

  useEffect(() => {
    load()
    api('/auth/members').then(setMembers).catch(() => {})
  }, [])

  const act = async (bet, action, body) => {
    try {
      await api(`/bets/${bet.id}/${action}`, { method: 'POST', body })
      load()
    } catch (err) { setToast(err.message) }
  }

  const create = async () => {
    try {
      await api('/bets', { method: 'POST', body: form })
      setOpen(false)
      setForm({ opponentId: '', terms: '', stake: '', stakeType: 'money' })
      load()
      setToast('Bet sent — waiting on them to take it.')
    } catch (err) { setToast(err.message) }
  }

  const bets = data?.bets || []
  const shown = useMemo(() => {
    if (filter === 'mine') return bets.filter((b) => b.proposer.id === member.id || b.opponent.id === member.id)
    if (filter === 'live') return bets.filter((b) => b.status === 'active' || b.status === 'proposed')
    if (filter === 'settled') return bets.filter((b) => b.status === 'settled')
    return bets
  }, [bets, filter, member.id])

  const needsMe = bets.filter(
    (b) =>
      (b.status === 'proposed' && b.opponent.id === member.id) ||
      (b.status === 'active' && b.claimedById && b.claimedById !== member.id &&
        (b.proposer.id === member.id || b.opponent.id === member.id))
  )

  return (
    <Stack spacing={4}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ sm: 'flex-end' }}>
        <Box>
          <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 52 } }}>Side Bets</Typography>
          <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
            Cash, bottles, and bragging rights — settled by both parties, on the record.
          </Typography>
        </Box>
        <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
          New bet
        </Button>
      </Stack>

      {needsMe.length > 0 && (
        <Alert severity="warning">
          {needsMe.length} bet{needsMe.length > 1 ? 's need' : ' needs'} your answer.
        </Alert>
      )}

      {data?.ledger?.some((l) => l.won || l.lost) && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h3" sx={{ fontSize: 26, mb: 2.5 }}>The Ledger</Typography>
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(4,1fr)' } }}>
            {data.ledger.filter((l) => l.won || l.lost || l.open).map((l) => (
              <Box key={l.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                <Typography variant="h5" sx={{ fontSize: 16, mb: 0.75 }}>{l.name}</Typography>
                <Stack direction="row" spacing={1.75} alignItems="baseline">
                  <Stack direction="row" spacing={0.4} alignItems="baseline">
                    <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 24, color: 'success.main' }}>{l.won}</Typography>
                    <Typography variant="overline" sx={{ color: 'text.secondary' }}>W</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.4} alignItems="baseline">
                    <Typography sx={{ fontFamily: '"Anton", sans-serif', fontSize: 24, color: 'error.main' }}>{l.lost}</Typography>
                    <Typography variant="overline" sx={{ color: 'text.secondary' }}>L</Typography>
                  </Stack>
                  {l.open > 0 && (
                    <Typography variant="overline" sx={{ color: BRAND.gold }}>{l.open} open</Typography>
                  )}
                </Stack>
                {l.spoils.length > 0 && (
                  <>
                    <Divider sx={{ my: 1 }} />
                    {l.spoils.map((s, i) => (
                      <Typography key={i} variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                        {s.stake} from {s.from}
                      </Typography>
                    ))}
                  </>
                )}
              </Box>
            ))}
          </Box>
        </Paper>
      )}

      <ToggleButtonGroup
        size="small" exclusive value={filter}
        onChange={(_e, v) => v && setFilter(v)}
      >
        <ToggleButton value="mine">Mine</ToggleButton>
        <ToggleButton value="live">Open</ToggleButton>
        <ToggleButton value="settled">Settled</ToggleButton>
        <ToggleButton value="all">All</ToggleButton>
      </ToggleButtonGroup>

      {shown.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontSize: 20, color: 'text.secondary' }}>
            Nothing here yet
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.disabled', mt: 0.5 }}>
            Somebody talk some trash.
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2,1fr)', xl: 'repeat(3,1fr)' } }}>
          {shown.map((bet) => (
            <BetCard key={bet.id} bet={bet} me={member} onAction={act} />
          ))}
        </Box>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ fontFamily: '"Barlow Condensed", sans-serif', textTransform: 'uppercase', fontSize: 26 }}>
          New side bet
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              select fullWidth label="Who are you betting?" value={form.opponentId}
              onChange={(e) => setForm({ ...form, opponentId: e.target.value })}
            >
              {members.filter((m) => m.id !== member.id).map((m) => (
                <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth multiline rows={2} label="The bet"
              placeholder="Cowboys win more games than the Giants"
              value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })}
            />
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                Stake
              </Typography>
              <ToggleButtonGroup
                size="small" exclusive value={form.stakeType}
                onChange={(_e, v) => v && setForm({ ...form, stakeType: v })}
                sx={{ mb: 2 }}
              >
                {STAKE_TYPES.map((s) => (
                  <ToggleButton key={s.value} value={s.value}>{s.emoji} {s.label}</ToggleButton>
                ))}
              </ToggleButtonGroup>
              <TextField
                fullWidth label="What's on the line?"
                placeholder={form.stakeType === 'booze' ? 'Bottle of Blanton\'s' : form.stakeType === 'money' ? '$50' : 'Loser posts the photo'}
                value={form.stake} onChange={(e) => setForm({ ...form, stake: e.target.value })}
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={create} disabled={!form.opponentId || !form.terms.trim() || !form.stake.trim()}>
            Send it
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(toast)} autoHideDuration={3500} onClose={() => setToast(null)} message={toast} />
    </Stack>
  )
}
