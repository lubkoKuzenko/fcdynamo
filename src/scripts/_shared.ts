/**
 * Спільне для скриптів імпорту зі старого сайту (плани 003–005).
 * Запуск: npx payload run src/scripts/<script>.ts [dry-run]
 */
import fs from 'fs'
import path from 'path'
import type { Payload } from 'payload'

export const CONTENT_DIR = path.resolve(process.cwd(), 'content')
// `payload run` передає скрипту лише позиційні аргументи (прапорці на кшталт --dry-run відкидає),
// тому: `npx payload run src/scripts/x.ts dry-run` або `DRY_RUN=1 npx payload run …`
export const DRY_RUN =
  process.argv.slice(2).some((a) => a.replace(/^-+/, '') === 'dry-run') || ['1', 'true'].includes(process.env.DRY_RUN ?? '')

export type FrontMatter = Record<string, string | number>

/** Мінімальний розбір front matter: рядки `key: "json-рядок"` або `key: число`. */
export function readMarkdown(file: string): { data: FrontMatter; body: string } {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) return { data: {}, body: raw }
  const data: FrontMatter = {}
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/)
    if (!kv) continue
    const v = kv[2].trim()
    if (v.startsWith('"')) data[kv[1]] = JSON.parse(v)
    else if (/^-?\d+(\.\d+)?$/.test(v)) data[kv[1]] = Number(v)
    else data[kv[1]] = v
  }
  return { data, body: m[2] }
}

/** «СИНЯВСЬКИЙ Роман Назарович» → { lastName: «Синявський», firstName, middleName } */
export function parseFullName(full: string) {
  const [last, first, ...rest] = full.trim().split(/\s+/)
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()
  return { lastName: cap(last), firstName: first, middleName: rest.join(' ') || undefined }
}

/** «ПРЕЗИДЕНТ КЛУБУ» → «Президент клубу» */
export const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()

export function platformOf(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, '')
  if (host.includes('facebook')) return 'facebook'
  if (host.includes('instagram')) return 'instagram'
  if (host.includes('youtube') || host === 'youtu.be') return 'youtube'
  if (host === 't.me' || host.includes('telegram')) return 'telegram'
  if (host.includes('tiktok')) return 'tiktok'
  return null
}

/**
 * Завантажує файл у `media` або повертає вже наявний (ключ: ім'я файлу),
 * щоб повторний запуск не плодив копії.
 */
export async function ensureMedia(payload: Payload, filePath: string, alt: string): Promise<number | string | null> {
  // Payload може змінити розширення (.jpeg → .jpg), тож шукаємо за назвою без розширення
  const stem = path.basename(filePath, path.extname(filePath))
  const candidates = ['jpg', 'jpeg', 'png', 'webp', 'gif'].map((ext) => `${stem}.${ext}`)
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { in: candidates } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) return existing.docs[0].id
  if (DRY_RUN) return null
  const doc = await payload.create({ collection: 'media', filePath, data: { alt } })
  return doc.id
}

export class Report {
  created: string[] = []
  updated: string[] = []
  review: string[] = []
  errors: string[] = []

  print(title: string) {
    const line = (label: string, items: string[]) => {
      console.log(`\n${label}: ${items.length}`)
      for (const i of items) console.log(`  - ${i}`)
    }
    console.log(`\n=== ${title}${DRY_RUN ? ' (dry run, нічого не записано)' : ''} ===`)
    line('Створено', this.created)
    line('Оновлено', this.updated)
    if (this.review.length) line('Перевірити вручну', this.review)
    if (this.errors.length) line('Помилки', this.errors)
  }
}
