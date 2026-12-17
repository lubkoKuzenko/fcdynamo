import { getPayloadClient } from '@/lib/payload'
import { getSiteUrl } from '@/lib/site-url'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const dynamic = 'force-static'

export async function GET() {
  const site = getSiteUrl()
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    limit: 20,
    depth: 0,
  })
  const items = docs
    .map(
      (p) => `<item>
  <title>${esc(p.title)}</title>
  <link>${site}/news/${p.slug}</link>
  <guid>${site}/news/${p.slug}</guid>
  <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
  <description>${esc(p.excerpt)}</description>
</item>`,
    )
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>Новини — ФК «Динамо» Львів</title>
<link>${site}/news</link>
<description>Новини ДЮФА «Динамо» Львів</description>
<language>uk</language>
${items}
</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
