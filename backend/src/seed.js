import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PrismaClient } from '@prisma/client'
import { parseCsv } from './lib/csv.js'
import { byCsv } from './lib/categories.js'
import { normalizeTeam } from './lib/nfl.js'
import { DEFAULT_SETTINGS } from './lib/settings.js'

const prisma = new PrismaClient()
const here = dirname(fileURLToPath(import.meta.url))
const CSV_PATH = resolve(here, '../../data/picks-seed.csv')

const ADMINS = new Set(['Austin'])
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function main() {
  // This runs on every deploy. Once the group exists, re-importing the CSV would
  // clobber picks people have edited since — so bail unless explicitly forced.
  const existing = await prisma.member.count()
  if (existing > 0 && process.env.FORCE_SEED !== "true") {
    console.log(`Skipping seed — ${existing} members already exist. Set FORCE_SEED=true to re-import.`)
    return
  }

  const rows = parseCsv(readFileSync(CSV_PATH, 'utf8'))
  const [header, ...body] = rows
  const columns = header.map((h) => byCsv[h.trim()] || null)

  let members = 0
  let picks = 0
  let skipped = []

  for (const row of body) {
    const name = row[0]?.trim()
    if (!name) continue

    const member = await prisma.member.upsert({
      where: { name },
      update: {},
      create: { name, slug: slugify(name), isAdmin: ADMINS.has(name) },
    })
    members += 1

    for (let i = 1; i < row.length; i++) {
      const category = columns[i]
      const raw = row[i]?.trim()
      if (!category || !raw) continue

      let value = raw
      if (category.type === 'team') {
        const canonical = normalizeTeam(raw)
        if (!canonical) { skipped.push(`${name} / ${category.label}: "${raw}"`); continue }
        value = canonical
      }

      await prisma.pick.upsert({
        where: { memberId_categoryKey: { memberId: member.id, categoryKey: category.key } },
        update: { value },
        create: { memberId: member.id, categoryKey: category.key, value },
      })
      picks += 1
    }
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } })
  }

  console.log(`Seeded ${members} members and ${picks} picks.`)
  if (skipped.length) {
    console.log(`\nUnrecognized team names (left blank for the member to fill in):`)
    skipped.forEach((s) => console.log('  ' + s))
  }
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
