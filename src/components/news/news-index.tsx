import { notFound } from 'next/navigation'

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

export const NEWS_PER_PAGE = 12

export const newsPageHref = (p: number) => (p === 1 ? '/news' : `/news/page/${p}`)

export async function countNewsPages() {
  const payload = await getPayloadClient()
  const { totalDocs } = await payload.count({ collection: 'posts', where: { _status: { equals: 'published' } } })
  return Math.max(1, Math.ceil(totalDocs / NEWS_PER_PAGE))
}

export async function NewsIndex({ page }: { page: number }) {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    limit: NEWS_PER_PAGE,
    page,
    depth: 1,
  })
  if (page > 1 && result.docs.length === 0) notFound()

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
                    <PaginationPrevious href={newsPageHref(page - 1)} text="Попередня" />
                  </PaginationItem>
                ) : null}
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                  <PaginationItem key={p}>
                    <PaginationLink href={newsPageHref(p)} isActive={p === page}>
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                {result.hasNextPage ? (
                  <PaginationItem>
                    <PaginationNext href={newsPageHref(page + 1)} text="Наступна" />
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
