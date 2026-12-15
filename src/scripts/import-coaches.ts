/**
 * Імпорт тренерів, команд і локацій зі старого сайту (план 005, §4).
 * npx payload run src/scripts/import-coaches.ts [dry-run]
 *
 * Ідемпотентний: локації — за slug, люди — за slug, команди — за роком народження.
 * Запускати після import-leadership (Наванкевич уже є як керівник; тут лише вмикається роль тренера).
 */
import path from 'path'
import { getPayload } from 'payload'

import config from '@payload-config'
import { slugify } from '@/lib/translit'

import { CONTENT_DIR, DRY_RUN, ensureMedia, parseFullName, readMarkdown, Report } from './_shared'

const LOCATIONS = [
  { key: 'Янева', name: 'Янева', address: 'вул. Янева, 10', order: 1 },
  { key: 'Блажкевич', name: 'Левандівка', address: 'вул. Блажкевич, 14', order: 2 },
]

export function parseCoaches(body: string) {
  return body
    .split(/^(?=!\[)/m)
    .slice(1)
    .map((chunk) => {
      const photo = chunk.match(/^!\[[^\]]*\]\(([^)]+)\)/)?.[1]
      const name = chunk.match(/^###\s+(.+)$/m)?.[1].trim()
      const teamsLine = chunk.match(/^Тренер команди.+$/m)?.[0] ?? ''
      const years = [...teamsLine.matchAll(/(\d{4})\s*р\.\s*н/g)].map((m) => Number(m[1]))
      const locLine = chunk.match(/^Локація:\s*(.+)$/m)?.[1] ?? ''
      const locations = LOCATIONS.filter((l) => locLine.includes(l.key))
        // у порядку згадки в рядку
        .sort((a, b) => locLine.indexOf(a.key) - locLine.indexOf(b.key))
        .map((l) => l.key)
      const phone = chunk.match(/^0\d{2}[\d ]{7,}$/m)?.[0].trim()
      if (!photo || !name || !years.length || !locations.length || !phone)
        throw new Error(`Не вдалося розібрати блок: ${chunk.slice(0, 80)}`)
      return { photo, name, years, locations, phone }
    })
}

async function main() {
  const payload = await getPayload({ config })
  const report = new Report()
  const dir = path.join(CONTENT_DIR, 'trenery')
  const coaches = parseCoaches(readMarkdown(path.join(dir, 'index.md')).body)

  // 1. Локації
  const locationIds = new Map<string, number | string | null>()
  for (const l of LOCATIONS) {
    const slug = slugify(l.name)
    const found = await payload.find({ collection: 'locations', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
    const data = { name: l.name, address: l.address, slug, order: l.order }
    if (found.docs[0]) {
      if (!DRY_RUN) await payload.update({ collection: 'locations', id: found.docs[0].id, data })
      locationIds.set(l.key, found.docs[0].id)
      report.updated.push(`Локація ${l.name}`)
    } else {
      const doc = DRY_RUN ? null : await payload.create({ collection: 'locations', data })
      locationIds.set(l.key, doc?.id ?? null)
      report.created.push(`Локація ${l.name} (${l.address})`)
    }
  }
  report.review.push('Локація «Левандівка» = вул. Блажкевич, 14 — припущення плану 005, підтвердити з клубом')

  // 2. Тренери
  const coachIds = new Map<string, number | string | null>()
  for (const [i, c] of coaches.entries()) {
    try {
      const { lastName, firstName, middleName } = parseFullName(c.name)
      const fullName = [lastName, firstName, middleName].filter(Boolean).join(' ')
      const slug = slugify(`${lastName} ${firstName}`)
      const found = await payload.find({ collection: 'people', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
      const prev = found.docs[0]
      const photo = prev?.photo ? null : await ensureMedia(payload, path.join(dir, c.photo), `${fullName}, тренер`)
      if (prev?.photo) {
        const own = await payload.find({
          collection: 'media',
          where: { filename: { equals: path.basename(c.photo) } },
          limit: 1,
          depth: 0,
        })
        if (own.docs[0]?.id !== prev.photo)
          report.review.push(`${fullName}: фото тренера (${c.photo}) не застосовано, бо вже є інше фото (з «Керівництва»)`)
      }

      const data = {
        lastName,
        firstName,
        middleName,
        slug,
        ...(photo ? { photo: photo as number } : {}),
        coaching: { isCoach: true, title: 'Тренер', phone: c.phone, order: i + 1 },
      }
      if (DRY_RUN) {
        coachIds.set(c.name, prev?.id ?? null)
        ;(prev ? report.updated : report.created).push(`${fullName}: ${c.years.join(', ')} р.н., ${c.phone}`)
      } else if (prev) {
        await payload.update({ collection: 'people', id: prev.id, data })
        coachIds.set(c.name, prev.id)
        report.updated.push(`${fullName} (тренер)`)
      } else {
        const doc = await payload.create({ collection: 'people', data })
        coachIds.set(c.name, doc.id)
        report.created.push(`${fullName} (тренер)`)
      }
    } catch (err) {
      report.errors.push(`${c.name}: ${(err as Error).message}`)
    }
  }

  // 3. Команди за роком народження; локація — з першої картки тренера цієї команди
  const years = [...new Set(coaches.flatMap((c) => c.years))].sort()
  for (const year of years) {
    const yearCoaches = coaches.filter((c) => c.years.includes(year))
    const locKeys = [...new Set(yearCoaches.flatMap((c) => c.locations))]
    if (locKeys.length > 1) report.review.push(`Команда ${year}: тренери з кількох локацій (${locKeys.join(', ')}), призначено першу`)
    const coachRefs = yearCoaches.map((c) => coachIds.get(c.name)).filter((id): id is number => id != null)
    const location = locationIds.get(locKeys[0]) as number | null
    const data = {
      name: `Динамо ${year}`,
      birthYear: year,
      ...(location ? { location } : {}),
      coaches: coachRefs,
      isActive: true,
    }
    try {
      const found = await payload.find({ collection: 'teams', where: { birthYear: { equals: year } }, limit: 1, depth: 0 })
      const label = `Команда ${year}: ${yearCoaches.map((c) => parseFullName(c.name).lastName).join(', ')}`
      if (DRY_RUN) (found.docs[0] ? report.updated : report.created).push(label)
      else if (found.docs[0]) {
        await payload.update({ collection: 'teams', id: found.docs[0].id, data })
        report.updated.push(label)
      } else {
        await payload.create({ collection: 'teams', data })
        report.created.push(label)
      }
    } catch (err) {
      report.errors.push(`Команда ${year}: ${(err as Error).message}`)
    }
  }
  report.review.push('Склад зі старого сайту застарів (план 005, відкрите питання 1): команди 2007–2010 р.н. і тренери з новин')

  report.print('Тренери')
  process.exit(report.errors.length ? 1 : 0)
}

await main()
