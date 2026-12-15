/**
 * Імпорт керівництва зі старого сайту (план 004, §4).
 * npx payload run src/scripts/import-leadership.ts [dry-run]
 *
 * Ідемпотентний: ключ — slug людини. Порядок — за ієрархією (план 004, відкрите питання 1).
 */
import path from 'path'
import { getPayload } from 'payload'

import config from '@payload-config'
import { slugify } from '@/lib/translit'

import { CONTENT_DIR, DRY_RUN, ensureMedia, parseFullName, platformOf, readMarkdown, Report, sentenceCase } from './_shared'

const ORDER = ['Президент клубу', 'Віцепрезидент клубу', 'Генеральний директор', 'Спортивний директор', 'Комерційний директор']

type Social = { platform: 'facebook' | 'instagram' | 'youtube' | 'telegram' | 'tiktok'; url: string }

export function parseLeaders(body: string) {
  return body
    .split(/^(?=!\[)/m)
    .slice(1)
    .map((chunk) => {
      const photo = chunk.match(/^!\[[^\]]*\]\(([^)]+)\)/)?.[1]
      const name = chunk.match(/^###\s+(.+)$/m)?.[1].trim()
      const position = chunk.match(/^###.+\n+([^\n-][^\n]*)$/m)?.[1].trim()
      const socials = [...chunk.matchAll(/^- \[[^\]]+\]\(([^)]+)\)/gm)]
        .map(([, url]) => ({ platform: platformOf(url), url }))
        .filter((s): s is Social => Boolean(s.platform))
      if (!photo || !name || !position) throw new Error(`Не вдалося розібрати блок: ${chunk.slice(0, 80)}`)
      return { photo, name, position: sentenceCase(position), socials }
    })
}

async function main() {
  const payload = await getPayload({ config })
  const report = new Report()
  const dir = path.join(CONTENT_DIR, 'kerivnytstvo')
  const leaders = parseLeaders(readMarkdown(path.join(dir, 'index.md')).body)

  for (const l of leaders) {
    try {
      const { lastName, firstName, middleName } = parseFullName(l.name)
      const fullName = [lastName, firstName, middleName].filter(Boolean).join(' ')
      const slug = slugify(`${lastName} ${firstName}`)
      const idx = ORDER.indexOf(l.position)
      if (idx < 0) report.review.push(`${fullName}: посада «${l.position}» поза списком порядку`)
      const photo = await ensureMedia(payload, path.join(dir, l.photo), `${fullName}, ${l.position.toLowerCase()}`)

      const existing = await payload.find({ collection: 'people', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
      const prev = existing.docs[0]
      const data = {
        lastName,
        firstName,
        middleName,
        slug,
        // фото керівника не перезаписуємо, якщо людину вже створено з іншим фото
        ...(prev?.photo ? {} : { photo: photo as number }),
        socials: l.socials,
        leadership: { isLeader: true, position: l.position, order: idx < 0 ? 100 : idx + 1 },
      }
      if (DRY_RUN) {
        ;(prev ? report.updated : report.created).push(`${fullName} — ${l.position} (${l.socials.length} соцмереж)`)
        continue
      }
      if (prev) {
        await payload.update({ collection: 'people', id: prev.id, data })
        report.updated.push(`${fullName} — ${l.position}`)
      } else {
        await payload.create({ collection: 'people', data })
        report.created.push(`${fullName} — ${l.position}`)
      }
    } catch (err) {
      report.errors.push(`${l.name}: ${(err as Error).message}`)
    }
  }

  report.print('Керівництво')
  process.exit(report.errors.length ? 1 : 0)
}

await main()
