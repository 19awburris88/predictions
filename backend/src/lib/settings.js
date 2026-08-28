// 2026 season kickoff (Thu Sep 10, 8:20pm ET) — picks freeze here and everyone's
// sheet becomes public.
export const DEFAULT_SETTINGS = {
  lockAt: '2026-09-11T00:20:00.000Z',
  season: '2026-27',
}

export async function getSettings(prisma) {
  const rows = await prisma.setting.findMany()
  const stored = Object.fromEntries(rows.map((r) => [r.key, r.value]))
  const settings = { ...DEFAULT_SETTINGS, ...stored }
  return { ...settings, locked: new Date() >= new Date(settings.lockAt) }
}
