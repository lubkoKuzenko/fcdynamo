import Link from 'next/link'

import { MediaImage } from '@/components/media-image'
import { formatDate, readingMinutes } from '@/lib/format'
import type { Post } from '@/payload-types'

export const CATEGORY_LABELS: Record<NonNullable<Post['category']>, string> = {
  matches: 'Матчі',
  tournaments: 'Турніри',
  academy: 'Життя академії',
}

/** Картка новини в стилі «блогу»: висока обкладинка, моно-заголовок ВЕЛИКИМИ, рядок «мітка: значення». */
export function PostCard({ post, priority = false }: { post: Post; priority?: boolean }) {
  const href = `/news/${post.slug}`
  return (
    <article className="group flex flex-col">
      <Link
        href={href}
        className="bg-muted relative block h-72 overflow-hidden rounded-[var(--radius-card)] md:h-[22rem]"
        tabIndex={-1}
        aria-hidden
      >
        <MediaImage
          media={post.cover}
          size="card"
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="transition-transform duration-500 group-hover:scale-105"
          priority={priority}
        />
        {post.category ? (
          <span className="label-mono bg-primary text-primary-foreground absolute top-4 left-4 rounded-full px-3 py-1 text-xs">
            {CATEGORY_LABELS[post.category]}
          </span>
        ) : null}
      </Link>
      <div className="flex flex-col gap-3 pt-5">
        <h3 className="label-mono line-clamp-3 text-lg leading-snug md:text-xl">
          <Link href={href} className="hover:text-primary transition-colors">
            {post.title}
          </Link>
        </h3>
        <dl className="label-mono text-muted-foreground flex flex-wrap justify-between gap-x-6 gap-y-1 text-xs">
          <div className="flex gap-1.5">
            <dt>Дата:</dt>
            <dd>
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Читати:</dt>
            <dd>{readingMinutes(post.content, post.excerpt)} хв</dd>
          </div>
        </dl>
      </div>
    </article>
  )
}

export function PostGrid({ posts, priorityFirst = false }: { posts: Post[]; priorityFirst?: boolean }) {
  return (
    <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((p, i) => (
        <PostCard key={p.id} post={p} priority={priorityFirst && i < 3} />
      ))}
    </div>
  )
}
