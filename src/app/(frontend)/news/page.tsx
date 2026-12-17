import type { Metadata } from 'next'

import { NewsIndex } from '@/components/news/news-index'

export const metadata: Metadata = {
  title: 'Новини',
  description: 'Новини ДЮФА «Динамо» Львів: матчі, турніри та життя академії.',
  alternates: { canonical: '/news', types: { 'application/rss+xml': '/news/rss.xml' } },
}

export default function NewsPage() {
  return <NewsIndex page={1} />
}
