import fs from 'fs'
import path from 'path'

type Redirect = {
  source: string
  destination: string
  statusCode: 301
  has?: { type: 'query'; key: string; value?: string }[]
}

/**
 * 301-редиректи зі старого сайту fcdynamo.lviv.ua (плани 003–005).
 * Список новин статичний: береться з content/news/<id>-<slug>/index.md
 * (новий slug = старий без числового префікса).
 */
function legacyNewsRedirects(): Redirect[] {
  const dir = path.resolve(process.cwd(), 'content/news')
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d+-/.test(d.name))
    .map((d) => ({
      source: `/${d.name}.html`,
      destination: `/news/${d.name.replace(/^\d+-/, '')}`,
      statusCode: 301,
    }))
}

export function redirects(): Redirect[] {
  return [
    // статичні сторінки
    { source: '/kerivnytstvo.html', destination: '/leadership', statusCode: 301 },
    { source: '/trenery.html', destination: '/coaches', statusCode: 301 },
    // 12 перенесених новин
    ...legacyNewsRedirects(),
    // решта архіву (не переносимо) → стрічка новин
    { source: '/:legacy(\\d+-[^/]+\\.html)', destination: '/news', statusCode: 301 },
    {
      source: '/news',
      has: [{ type: 'query', key: 'page', value: '(?<page>\\d+)' }],
      destination: '/news/page/:page',
      statusCode: 301,
    },
    // стара пагінація /?start=6 і RSS /?format=feed&type=rss
    { source: '/', has: [{ type: 'query', key: 'start' }], destination: '/news', statusCode: 301 },
    { source: '/', has: [{ type: 'query', key: 'format', value: 'feed' }], destination: '/news/rss.xml', statusCode: 301 },
  ]
}
