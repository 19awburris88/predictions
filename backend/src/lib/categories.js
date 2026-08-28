import { ALL_TEAMS, DIVISIONS, conferenceTeams } from './nfl.js'

// The 26 categories, in spreadsheet order. `csv` is the exact header text from
// the group's sheet so the seed importer can map columns without guessing.
//
// type drives both the input control and how a pick is graded:
//   'team'   -> dropdown, graded by exact match on the canonical team name
//   'person' -> free text (players/coaches), graded loosely + admin override,
//               because the group writes "Lamar", "Stingly", "Garrett", etc.
export const CATEGORIES = [
  ...Object.keys(DIVISIONS).map((d) => ({
    key: d.toLowerCase().replace(/\s+/g, '-'),
    label: d,
    csv: d,
    group: 'Divisions',
    type: 'team',
    options: DIVISIONS[d],
    points: 1,
  })),
  { key: 'afc-winner', label: 'AFC Champion', csv: 'AFC Winner', group: 'Playoffs', type: 'team', options: conferenceTeams('AFC'), points: 3 },
  { key: 'nfc-winner', label: 'NFC Champion', csv: 'NFC Winner', group: 'Playoffs', type: 'team', options: conferenceTeams('NFC'), points: 3 },
  { key: 'sb-champs', label: 'Super Bowl Champion', csv: 'SB Champs', group: 'Playoffs', type: 'team', options: ALL_TEAMS, points: 5 },

  { key: 'mvp', label: 'MVP', csv: 'MVP ', group: 'Awards', type: 'person', points: 4 },
  { key: 'opoy', label: 'Offensive Player of the Year', csv: 'OPOY', group: 'Awards', type: 'person', points: 3 },
  { key: 'dpoy', label: 'Defensive Player of the Year', csv: 'DPOY', group: 'Awards', type: 'person', points: 3 },
  { key: 'comeback-poy', label: 'Comeback Player of the Year', csv: 'Comeback POY', group: 'Awards', type: 'person', points: 2 },
  { key: 'coy', label: 'Coach of the Year', csv: 'COY', group: 'Awards', type: 'person', points: 2 },
  { key: 'rookie-opoy', label: 'Offensive Rookie of the Year', csv: 'Rookie OPOY', group: 'Awards', type: 'person', points: 2 },
  { key: 'rookie-dpoy', label: 'Defensive Rookie of the Year', csv: 'Rookie DPOY', group: 'Awards', type: 'person', points: 2 },

  { key: 'most-passing-td', label: "Most Passing TD's", csv: "Most Passing TD's", group: 'Stat Leaders', type: 'person', points: 2 },
  { key: 'most-receiving-td', label: "Most Receiving TD's", csv: "Most Receiving TD's", group: 'Stat Leaders', type: 'person', points: 2 },
  { key: 'most-rushing-td', label: "Most Rushing TD's", csv: "Most Rushing TD's", group: 'Stat Leaders', type: 'person', points: 2 },
  { key: 'most-sacks', label: 'Most Sacks', csv: 'Most Sacks', group: 'Stat Leaders', type: 'person', points: 2 },
  { key: 'most-int', label: "Most INT's", csv: "Most INT's", group: 'Stat Leaders', type: 'person', points: 2 },

  { key: 'best-record', label: 'Best Record', csv: 'Best Record ', group: 'Wildcards', type: 'team', options: ALL_TEAMS, points: 2 },
  { key: 'worst-record', label: 'Worst Record', csv: 'Worst Record', group: 'Wildcards', type: 'team', options: ALL_TEAMS, points: 2 },
  { key: 'first-coach-fired', label: '1st Coach Fired', csv: '1st Coach Fired', group: 'Wildcards', type: 'person', points: 3 },
]

export const CATEGORY_GROUPS = ['Divisions', 'Playoffs', 'Awards', 'Stat Leaders', 'Wildcards']

export const byKey = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]))
export const byCsv = Object.fromEntries(CATEGORIES.map((c) => [c.csv.trim(), c]))
export const TOTAL_POINTS = CATEGORIES.reduce((sum, c) => sum + c.points, 0)
