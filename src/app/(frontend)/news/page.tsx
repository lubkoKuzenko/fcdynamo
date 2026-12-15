import type { Metadata } from 'next'

import { PostGrid } from '@/components/news/post-card'
import { EmptyState, PageHeader } from '@/components/site/page-header'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { getPayloadClient } from '@/lib/payload'

export const metadata: Metadata = {
  title: 'Новини',
  description: 'Новини ДЮФА «Динамо» Львів: матчі, турніри та життя академії.',
  alternates: { canonical: '/news', types: { 'application/rss+xml': '/news/rss.xml' } },
}

const PER_PAGE = 12

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    limit: PER_PAGE,
    page,
    depth: 1,
  })
  const href = (p: number) => (p === 1 ? '/news' : `/news?page=${p}`)

  return (
    <>
      <PageHeader
        title="Новини"
        eyebrow="Блог академії"
        description="Матчі, турніри, перемоги й життя академії «Динамо» Львів."
      />
      {result.docs.length === 0 ? (
        <EmptyState>Новин поки немає.</EmptyState>
      ) : (
        <div className="container-site grid gap-12">
          <PostGrid posts={result.docs} priorityFirst />
          {result.totalPages > 1 ? (
            <Pagination className="label-mono mt-4">
              <PaginationContent>
                {result.hasPrevPage ? (
                  <PaginationItem>
                    <PaginationPrevious href={href(page - 1)} text="Попередня" />
                  </PaginationItem>
                ) : null}
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                  <PaginationItem key={p}>
                    <PaginationLink href={href(p)} isActive={p === page}>
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                {result.hasNextPage ? (
                  <PaginationItem>
                    <PaginationNext href={href(page + 1)} text="Наступна" />
                  </PaginationItem>
                ) : null}
              </PaginationContent>
            </Pagination>
          ) : null}
        </div>
      )}
    </>
  )
}
