// Team identity for the UI: official club colors and abbreviations. No NFL marks
// or logos are used — badges are built from the abbreviation and the club palette.
export const TEAMS = {
  Bills:      { abbr: 'BUF', city: 'Buffalo',      primary: '#00338D', secondary: '#C60C30' },
  Dolphins:   { abbr: 'MIA', city: 'Miami',        primary: '#008E97', secondary: '#FC4C02' },
  Patriots:   { abbr: 'NE',  city: 'New England',  primary: '#002244', secondary: '#C60C30' },
  Jets:       { abbr: 'NYJ', city: 'New York',     primary: '#125740', secondary: '#FFFFFF' },
  Ravens:     { abbr: 'BAL', city: 'Baltimore',    primary: '#241773', secondary: '#9E7C0C' },
  Bengals:    { abbr: 'CIN', city: 'Cincinnati',   primary: '#FB4F14', secondary: '#101820' },
  Browns:     { abbr: 'CLE', city: 'Cleveland',    primary: '#FF3C00', secondary: '#311D00' },
  Steelers:   { abbr: 'PIT', city: 'Pittsburgh',   primary: '#FFB612', secondary: '#101820' },
  Texans:     { abbr: 'HOU', city: 'Houston',      primary: '#03202F', secondary: '#A71930' },
  Colts:      { abbr: 'IND', city: 'Indianapolis', primary: '#002C5F', secondary: '#A2AAAD' },
  Jaguars:    { abbr: 'JAX', city: 'Jacksonville', primary: '#006778', secondary: '#D7A22A' },
  Titans:     { abbr: 'TEN', city: 'Tennessee',    primary: '#0C2340', secondary: '#4B92DB' },
  Chiefs:     { abbr: 'KC',  city: 'Kansas City',  primary: '#E31837', secondary: '#FFB81C' },
  Broncos:    { abbr: 'DEN', city: 'Denver',       primary: '#FB4F14', secondary: '#002244' },
  Chargers:   { abbr: 'LAC', city: 'Los Angeles',  primary: '#0080C6', secondary: '#FFC20E' },
  Raiders:    { abbr: 'LV',  city: 'Las Vegas',    primary: '#A5ACAF', secondary: '#101820' },
  Cowboys:    { abbr: 'DAL', city: 'Dallas',       primary: '#041E42', secondary: '#869397' },
  Eagles:     { abbr: 'PHI', city: 'Philadelphia', primary: '#004C54', secondary: '#A5ACAF' },
  Giants:     { abbr: 'NYG', city: 'New York',     primary: '#0B2265', secondary: '#A71930' },
  Commanders: { abbr: 'WAS', city: 'Washington',   primary: '#5A1414', secondary: '#FFB612' },
  Lions:      { abbr: 'DET', city: 'Detroit',      primary: '#0076B6', secondary: '#B0B7BC' },
  Vikings:    { abbr: 'MIN', city: 'Minnesota',    primary: '#4F2683', secondary: '#FFC62F' },
  Packers:    { abbr: 'GB',  city: 'Green Bay',    primary: '#203731', secondary: '#FFB612' },
  Bears:      { abbr: 'CHI', city: 'Chicago',      primary: '#0B162A', secondary: '#C83803' },
  Buccaneers: { abbr: 'TB',  city: 'Tampa Bay',    primary: '#D50A0A', secondary: '#FF7900' },
  Falcons:    { abbr: 'ATL', city: 'Atlanta',      primary: '#A71930', secondary: '#101820' },
  Saints:     { abbr: 'NO',  city: 'New Orleans',  primary: '#D3BC8D', secondary: '#101820' },
  Panthers:   { abbr: 'CAR', city: 'Carolina',     primary: '#0085CA', secondary: '#101820' },
  '49ers':    { abbr: 'SF',  city: 'San Francisco',primary: '#AA0000', secondary: '#B3995D' },
  Rams:       { abbr: 'LAR', city: 'Los Angeles',  primary: '#003594', secondary: '#FFA300' },
  Seahawks:   { abbr: 'SEA', city: 'Seattle',      primary: '#69BE28', secondary: '#002244' },
  Cardinals:  { abbr: 'ARI', city: 'Arizona',      primary: '#97233F', secondary: '#000000' },
}

const hexToRgb = (hex) => {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}

// Perceived brightness (ITU-R BT.601), used to keep every badge readable on the
// dark field and to decide whether its text should be black or white.
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex)
  return (r * 299 + g * 587 + b * 114) / 1000
}

export const teamInfo = (name) => TEAMS[name] || null

// Several clubs are near-black, which disappears against the background — fall
// back to the secondary when the primary is too dark to register.
export function teamColor(name) {
  const t = TEAMS[name]
  if (!t) return '#8A94A6'
  return luminance(t.primary) < 55 ? t.secondary : t.primary
}

export const onTeamColor = (name) => (luminance(teamColor(name)) > 150 ? '#0A0D12' : '#FFFFFF')

export const teamAbbr = (name) => TEAMS[name]?.abbr || (name || '').slice(0, 3).toUpperCase()

export const alpha = (hex, a) => {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${a})`
}
