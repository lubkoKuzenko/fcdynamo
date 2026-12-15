/**
 * Транслітерація українського тексту латиницею (паспортна система КМУ 2010)
 * і перетворення на slug для URL.
 */
const MAP: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z',
  и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ь: '', ю: 'iu', я: 'ia', ʼ: '', "'": '', '’': '',
}
// На початку слова: Є→Ye, Ї→Yi, Й→Y, Ю→Yu, Я→Ya
const START: Record<string, string> = { є: 'ye', ї: 'yi', й: 'y', ю: 'yu', я: 'ya' }

export function transliterate(input: string): string {
  let out = ''
  const text = input.toLowerCase()
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const prev = i === 0 ? ' ' : text[i - 1]
    const atStart = !/[a-zа-яґєії0-9]/i.test(prev)
    // «зг» передається як «zgh»
    if (ch === 'г' && prev === 'з') {
      out += 'gh'
      continue
    }
    if (atStart && START[ch] !== undefined) out += START[ch]
    else if (MAP[ch] !== undefined) out += MAP[ch]
    else out += ch
  }
  return out
}

export function slugify(input: string): string {
  return transliterate(input)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
    .replace(/-+$/g, '')
}
