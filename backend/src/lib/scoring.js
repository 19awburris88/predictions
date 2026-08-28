import { byKey } from './categories.js'
import { normalizeTeam } from './nfl.js'

const clean = (s) =>
  String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()

const SUFFIXES = new Set(['jr', 'sr', 'ii', 'iii', 'iv', 'v'])
const nameTokens = (s) => clean(s).split(' ').filter((t) => t && !SUFFIXES.has(t))

function levenshtein(a, b) {
  if (a === b) return 0
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j]
      prev[j] = Math.min(
        prev[j] + 1,
        prev[j - 1] + 1,
        diag + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
      diag = tmp
    }
  }
  return prev[b.length]
}

// The group writes shorthand: "Lamar", "Dak", "Garrett", "Stingly". A pick counts
// if any of its name tokens closely matches any token of the real answer, so a
// first name, a last name or a near-miss spelling all land.
function personMatches(pick, actual) {
  const p = nameTokens(pick)
  const a = nameTokens(actual)
  if (!p.length || !a.length) return false
  if (p.join(' ') === a.join(' ')) return true
  return p.some((pt) =>
    a.some((at) => {
      if (pt.length < 3 || at.length < 3) return pt === at
      const tolerance = Math.min(pt.length, at.length) <= 5 ? 1 : 2
      return levenshtein(pt, at) <= tolerance
    })
  )
}

// Returns true / false, or null when the category has no result yet.
export function gradePick(pick, resultValue) {
  if (resultValue == null) return null
  if (pick?.overrideCorrect != null) return pick.overrideCorrect
  if (!pick?.value) return false
  const category = byKey[pick.categoryKey]
  if (!category) return false
  if (category.type === 'team') {
    const a = normalizeTeam(pick.value)
    const b = normalizeTeam(resultValue)
    return Boolean(a && b && a === b)
  }
  return personMatches(pick.value, resultValue)
}

export function scoreMember(picks, resultsByKey) {
  let points = 0
  let correct = 0
  let settled = 0
  const detail = {}
  for (const pick of picks) {
    const category = byKey[pick.categoryKey]
    if (!category) continue
    const result = resultsByKey[pick.categoryKey]
    const graded = gradePick(pick, result)
    detail[pick.categoryKey] = graded
    if (graded == null) continue
    settled += 1
    if (graded) {
      correct += 1
      points += category.points
    }
  }
  return { points, correct, settled, detail }
}
