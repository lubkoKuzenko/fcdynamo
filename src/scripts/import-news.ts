/**
 * Імпорт 12 новин зі старого сайту (план 003, §4).
 * npx payload run src/scripts/import-news.ts [dry-run]
 *
 * Ідемпотентний: ключ — slug (старий slug без числового префікса); наявна новина оновлюється.
 * (За legacy.id шукати не можна: підполе `id` у групі ламає SQL у db-postgres.)
 */
import fs from 'fs'
import path from 'path'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { getPayload, type RichTextField } from 'payload'

import config from '@payload-config'

import { CONTENT_DIR, DRY_RUN, ensureMedia, readMarkdown, Report } from './_shared'

const DEFAULT_AUTHOR = 'Пресслужба ДЮФА «Динамо» (Львів)'
const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Прибирає з тіла те, що вже є окремими полями: заголовок, обкладинку, анонс, підпис. */
export function cleanBody(body: string, excerpt: string): { markdown: string; author: string } {
  const blocks = body.trim().split(/\n{2,}/)
  if (blocks[0]?.startsWith('# ')) blocks.shift()
  if (/^!\[[^\]]*\]\(images\/[^)]+\)$/.test(blocks[0]?.trim() ?? '')) blocks.shift()
  if (blocks[0] && norm(blocks[0]) === norm(excerpt)) blocks.shift()

  let author = DEFAULT_AUTHOR
  const last = blocks.at(-1)?.trim() ?? ''
  const sig = last.match(/^\*\*(Пресслужба[^*]+)\*\*$/)
  if (sig) {
    author = sig[1].trim()
    blocks.pop()
  }
  return { markdown: blocks.join('\n\n'), author }
}

/** Анонс ≤ 400 символів: обрізаємо по кінцю речення, інакше по слову з «…». */
export function shortenExcerpt(text: string, max = 400): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const sentenceEnd = Math.max(...['. ', '! ', '? '].map((p) => cut.lastIndexOf(p)))
  if (sentenceEnd > max / 2) return cut.slice(0, sentenceEnd + 1)
  return `${cut.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}

async function main() {
  const payload = await getPayload({ config })
  const report = new Report()

  const postsCollection = payload.config.collections.find((c) => c.slug === 'posts')
  const contentField = postsCollection?.flattenedFields.find((f) => f.name === 'content') as RichTextField | undefined
  if (!contentField) throw new Error('Поле posts.content не знайдено')
  const editorConfig = editorConfigFactory.fromField({ field: contentField })

  const newsDir = path.join(CONTENT_DIR, 'news')
  const dirs = fs
    .readdirSync(newsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d+-/.test(d.name))
    .map((d) => d.name)
    .sort((a, b) => parseInt(a) - parseInt(b))

  for (const dir of dirs) {
    try {
      const { data, body } = readMarkdown(path.join(newsDir, dir, 'index.md'))
      const legacyId = parseInt(dir)
      const title = String(data.title)
      const excerpt = norm(String(data.excerpt))
      const { markdown, author } = cleanBody(body, excerpt)
      if (/!\[|\[Вбудовано/.test(markdown)) report.review.push(`${dir}: у тексті є зображення або вбудовування`)

      const content = convertMarkdownToLexical({ editorConfig, markdown })
      const coverPath = path.join(newsDir, dir, String(data.cover))
      const cover = await ensureMedia(payload, coverPath, title)

      const doc = {
        title,
        excerpt: shortenExcerpt(excerpt),
        cover: cover as number,
        content,
        slug: dir.replace(/^\d+-/, ''),
        publishedAt: String(data.date),
        author,
        legacy: { id: legacyId, url: String(data.source), views: Number(data.views) || undefined },
        _status: 'published' as const,
      }
      if (excerpt.length > 400) report.review.push(`${dir}: анонс обрізано до 400 символів`)

      const existing = await payload.find({
        collection: 'posts',
        where: { slug: { equals: doc.slug } },
        limit: 1,
        depth: 0,
        draft: true,
      })
      if (DRY_RUN) {
        ;(existing.docs[0] ? report.updated : report.created).push(`${legacyId} ${title}`)
        continue
      }
      if (existing.docs[0]) {
        await payload.update({ collection: 'posts', id: existing.docs[0].id, data: doc, draft: false })
        report.updated.push(`${legacyId} ${title}`)
      } else {
        await payload.create({ collection: 'posts', data: doc, draft: false })
        report.created.push(`${legacyId} ${title}`)
      }
    } catch (err) {
      report.errors.push(`${dir}: ${(err as Error).message}`)
    }
  }

  report.print('Новини')
  process.exit(report.errors.length ? 1 : 0)
}

await main()
