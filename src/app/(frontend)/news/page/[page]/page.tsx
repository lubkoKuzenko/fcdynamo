import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { countNewsPages, NewsIndex, newsPageHref } from '@/components/news/news-index'

type Params = Promise<{ page: string }>

const parsePage = (raw: string) => (/^\d+$/.test(raw) ? Number(raw) : NaN)

export async function generateStaticParams() {
  const pages = await countNewsPages()
  return Array.from({ length: pages - 1 }, (_, i) => ({ page: String(i + 2) }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = parsePage((await params).page)
  return {
    title: `Новини — сторінка ${page}`,
    description: 'Новини ДЮФА «Динамо» Львів: матчі, турніри та життя академії.',
    alternates: { canonical: newsPageHref(page), types: { 'application/rss+xml': '/news/rss.xml' } },
  }
}

export default async function NewsPagedPage({ params }: { params: Params }) {
  const page = parsePage((await params).page)
  if (!Number.isInteger(page) || page < 1) notFound()
  if (page === 1) permanentRedirect('/news')
  return <NewsIndex page={page} />
}
