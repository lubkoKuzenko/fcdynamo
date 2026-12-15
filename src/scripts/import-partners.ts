/**
 * Імпорт партнерів зі старого сайту (блок «Наші партнери», content/_layout/index.md).
 * npx payload run src/scripts/import-partners.ts [dry-run]
 *
 * Ідемпотентний: ключ — назва партнера. Порядок — як на старому сайті.
 */
import fs from 'fs'
import os from 'os'
import path from 'path'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

import config from '@payload-config'

import { CONTENT_DIR, DRY_RUN, readMarkdown, Report } from './_shared'

/** Логотипи на суцільному чорному фоні — на сайті показуємо на темній плитці */
const DARK_TILES = new Set(['img_9875.jpg'])

export function parsePartners(body: string) {
  const section = body.slice(body.indexOf('## Блок «Наші партнери»'))
  return [...section.matchAll(/^\|\s*([^|]+?)\s*\|\s*(https?:\/\/[^\s|]+)\s*\|\s*!\[[^\]]*\]\(([^)]+)\)\s*\|$/gm)].map(([, name, url, logo]) => ({
    name,
    url,
    logo,
  }))
}

/**
 * Обрізає порожні поля навколо логотипа (у файлів старого сайту вони різні),
 * щоб на сайті всі логотипи мали однакову «вагу». Завжди PNG — зберігає прозорість
 * (di3.jpg насправді PNG з альфою). Нове ім'я `<назва>-logo.png` скидає кеш зображень.
 */
async function uploadTrimmedLogo(payload: Payload, file: string, alt: string) {
  const stem = path.basename(file, path.extname(file))
  const name = `${stem}-logo.png`
  const found = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })
  if (found.docs[0]) return found.docs[0].id
  if (DRY_RUN) return null
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'partner-')), name)
  await sharp(file).trim({ threshold: 12 }).png().toFile(tmp)
  const doc = await payload.create({ collection: 'media', filePath: tmp, data: { alt } })
  return doc.id
}

/** Видаляє старі (необрізані) копії логотипа, якщо ними більше ніхто не користується. */
async function removeOldLogo(payload: Payload, file: string, keepId: number | string) {
  const stem = path.basename(file, path.extname(file))
  const old = await payload.find({
    collection: 'media',
    where: { filename: { in: ['jpg', 'jpeg', 'png', 'webp'].map((e) => `${stem}.${e}`) }, id: { not_equals: keepId } },
    depth: 0,
  })
  for (const m of old.docs) {
    const used = await payload.count({ collection: 'partners', where: { logo: { equals: m.id } } })
    if (!used.totalDocs) await payload.delete({ collection: 'media', id: m.id })
  }
}

async function main() {
  const payload = await getPayload({ config })
  const report = new Report()
  const dir = path.join(CONTENT_DIR, '_layout')
  const partners = parsePartners(readMarkdown(path.join(dir, 'index.md')).body)
  if (!partners.length) throw new Error('Партнерів у content/_layout/index.md не знайдено')

  for (const [i, p] of partners.entries()) {
    try {
      const logo = await uploadTrimmedLogo(payload, path.join(dir, p.logo), `Логотип: ${p.name}`)
      const data = {
        name: p.name,
        url: p.url,
        logo: logo as number,
        tile: DARK_TILES.has(path.basename(p.logo)) ? ('dark' as const) : ('light' as const),
        order: (i + 1) * 10,
        isActive: true,
      }
      const found = await payload.find({ collection: 'partners', where: { name: { equals: p.name } }, limit: 1, depth: 0 })
      if (DRY_RUN) (found.docs[0] ? report.updated : report.created).push(`${p.name} → ${p.url}`)
      else if (found.docs[0]) {
        await payload.update({ collection: 'partners', id: found.docs[0].id, data })
        await removeOldLogo(payload, path.join(dir, p.logo), logo as number)
        report.updated.push(p.name)
      } else {
        await payload.create({ collection: 'partners', data })
        report.created.push(`${p.name} → ${p.url}`)
      }
    } catch (err) {
      report.errors.push(`${p.name}: ${(err as Error).message}`)
    }
  }

  report.print('Партнери')
  process.exit(report.errors.length ? 1 : 0)
}

await main()
