// 32 NFL teams grouped by division. `name` is the canonical short name used
// everywhere in the app; picks are normalized to it on the way in.
export const DIVISIONS = {
  'AFC East': ['Bills', 'Dolphins', 'Patriots', 'Jets'],
  'AFC North': ['Ravens', 'Bengals', 'Browns', 'Steelers'],
  'AFC South': ['Texans', 'Colts', 'Jaguars', 'Titans'],
  'AFC West': ['Chiefs', 'Broncos', 'Chargers', 'Raiders'],
  'NFC East': ['Cowboys', 'Eagles', 'Giants', 'Commanders'],
  'NFC North': ['Lions', 'Vikings', 'Packers', 'Bears'],
  'NFC South': ['Buccaneers', 'Falcons', 'Saints', 'Panthers'],
  'NFC West': ['49ers', 'Rams', 'Seahawks', 'Cardinals'],
}

export const CONFERENCES = {
  AFC: ['AFC East', 'AFC North', 'AFC South', 'AFC West'],
  NFC: ['NFC East', 'NFC North', 'NFC South', 'NFC West'],
}

export const ALL_TEAMS = Object.values(DIVISIONS).flat().sort()

export const conferenceTeams = (conf) =>
  CONFERENCES[conf].flatMap((d) => DIVISIONS[d]).sort()

// City names, nicknames and misspellings the group actually types.
const ALIASES = {
  dallas: 'Cowboys',
  niners: '49ers',
  '9ers': '49ers',
  sf: '49ers',
  sanfrancisco: '49ers',
  bucs: 'Buccaneers',
  tampa: 'Buccaneers',
  tb: 'Buccaneers',
  miami: 'Dolphins',
  baltimore: 'Ravens',
  cincinnati: 'Bengals',
  cincy: 'Bengals',
  cleveland: 'Browns',
  pittsburgh: 'Steelers',
  houston: 'Texans',
  indy: 'Colts',
  indianapolis: 'Colts',
  jacksonville: 'Jaguars',
  jags: 'Jaguars',
  tennessee: 'Titans',
  kc: 'Chiefs',
  kansascity: 'Chiefs',
  denver: 'Broncos',
  lac: 'Chargers',
  vegas: 'Raiders',
  lasvegas: 'Raiders',
  buffalo: 'Bills',
  newengland: 'Patriots',
  pats: 'Patriots',
  ne: 'Patriots',
  nyj: 'Jets',
  nyg: 'Giants',
  philly: 'Eagles',
  philadelphia: 'Eagles',
  washington: 'Commanders',
  detroit: 'Lions',
  minnesota: 'Vikings',
  minny: 'Vikings',
  greenbay: 'Packers',
  gb: 'Packers',
  chicago: 'Bears',
  atlanta: 'Falcons',
  neworleans: 'Saints',
  carolina: 'Panthers',
  la: 'Rams',
  losangeles: 'Rams',
  seattle: 'Seahawks',
  arizona: 'Cardinals',
  cards: 'Cardinals',
}

const squash = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')

// Returns the canonical team name, or null if the input isn't a team.
export function normalizeTeam(input) {
  const key = squash(input)
  if (!key) return null
  const direct = ALL_TEAMS.find((t) => squash(t) === key)
  if (direct) return direct
  return ALIASES[key] || null
}
