const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Kyiv',
})

/** «15 грудня 2026» (без «р.») */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return ''
  return dateFormatter.format(new Date(value)).replace(/\s?р\.$/, '')
}

/** Нормалізує український номер до формату +380XXXXXXXXX або повертає null. */
export function normalizePhone(value: string | null | undefined): string | null {
  if (!value) return null
  const digits = value.replace(/\D/g, '')
  if (/^380\d{9}$/.test(digits)) return `+${digits}`
  if (/^0\d{9}$/.test(digits)) return `+38${digits}`
  return null
}

/** +380634889942 → «063 488 99 42» */
export function displayPhone(value: string | null | undefined): string {
  const phone = normalizePhone(value)
  if (!phone) return value ?? ''
  const d = phone.slice(3) // 0XXXXXXXXX
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8, 10)}`
}

type LexicalNode = { text?: string; children?: LexicalNode[] }

/** Час читання в хвилинах (≈180 слів/хв) для Lexical-вмісту. */
export function readingMinutes(content: unknown, extra = ''): number {
  const parts: string[] = [extra]
  const walk = (n: LexicalNode | undefined) => {
    if (!n) return
    if (typeof n.text === 'string') parts.push(n.text)
    n.children?.forEach(walk)
  }
  walk((content as { root?: LexicalNode } | null)?.root)
  const words = parts.join(' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 180))
}
