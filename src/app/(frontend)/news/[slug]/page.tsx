import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { MediaImage } from '@/components/media-image'
import { CATEGORY_LABELS, PostGrid } from '@/components/news/post-card'
import { CoverViewer } from '@/components/news/cover-viewer'
import { RichText } from '@/components/news/rich-text'
import { ShareButtons } from '@/components/news/share-buttons'
import { Eyebrow } from '@/components/site/kit'
import { formatDate, readingMinutes } from '@/lib/format'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'
import { getSiteUrl } from '@/lib/site-url'

type Params = Promise<{ slug: string }>

const getPost = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { slug: { equals: slug }, _status: { equals: 'published' } },
    limit: 1,
    depth: 2,
  })
  return docs[0] ?? null
})

export async function generateStaticParams() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    limit: 1000,
    depth: 0,
    select: { slug: true },
  })
  return docs.filter((d) => d.slug).map((d) => ({ slug: d.slug as string }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  const image = (post.meta?.image || post.cover) as Media | undefined
  const ogUrl = image?.sizes?.og?.url || image?.url
  return {
    title: post.meta?.title || post.title,
    description: post.meta?.description || post.excerpt,
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.meta?.title || post.title,
      description: post.meta?.description || post.excerpt,
      publishedTime: post.publishedAt,
      images: ogUrl ? [{ url: ogUrl, width: 1200, height: 630 }] : undefined,
    },
  }
}

export default async function PostPage({ params }: { params: Params }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const payload = await getPayloadClient()
  const others = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' }, id: { not_equals: post.id } },
    sort: '-publishedAt',
    limit: 3,
    depth: 1,
  })
  const siteUrl = getSiteUrl()
  const url = `${siteUrl}/news/${post.slug}`
  const cover = post.cover as Media

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    image: cover?.url ? [new URL(cover.url, siteUrl).toString()] : undefined,
    author: { '@type': 'Organization', name: post.author || 'ДЮФА «Динамо» Львів' },
    publisher: { '@type': 'SportsOrganization', name: 'ДЮФА «Динамо» Львів' },
    mainEntityOfPage: url,
  }

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Шапка новини: розмите фото як «атмосфера» з повільним наближенням, далі саме фото в рамці */}
      <header className="relative isolate overflow-hidden pt-32 pb-36 md:pt-40 md:pb-52">
        {cover ? (
          <div
            className="absolute inset-0 -z-20 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
            aria-hidden
          >
            <div className="animate-kenburns absolute inset-0 blur-2xl saturate-[1.6]">
              <MediaImage media={cover} size="thumbnail" sizes="400px" priority />
            </div>
          </div>
        ) : null}
        <div
          className="from-background via-background/55 to-background/25 dark:via-background/70 dark:to-background/45 absolute inset-0 -z-10 bg-gradient-to-t"
          aria-hidden
        />
        <div className="container-site relative">
          <div className="label-mono text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            {post.category ? (
              <span className="bg-primary text-primary-foreground rounded-full px-3 py-1">
                {CATEGORY_LABELS[post.category]}
              </span>
            ) : null}
            <span>
              <span className="opacity-60">Дата: </span>
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            </span>
            <span>
              <span className="opacity-60">Читати: </span>
              {readingMinutes(post.content, post.excerpt)} хв
            </span>
          </div>
          <h1 className="mt-5 max-w-5xl text-3xl leading-[1.1] font-bold tracking-[-0.02em] md:text-5xl">
            {post.title}
          </h1>
        </div>
      </header>

      {cover ? (
        <figure className="container-site relative z-10 -mt-24 md:-mt-40">
          <CoverViewer media={cover} />
        </figure>
      ) : null}

      <div className="container-site">
        <div className="mx-auto max-w-3xl py-12 md:py-16">
          <p className="text-xl leading-relaxed md:text-2xl">{post.excerpt}</p>
          <div className="my-10 h-px bg-border" />
          <RichText data={post.content} />
          {post.author ? (
            <p className="label-mono text-muted-foreground mt-12 text-sm">{post.author}</p>
          ) : null}
          <div className="my-10 h-px bg-border" />
          <ShareButtons url={url} title={post.title} />
        </div>
      </div>

      {others.docs.length ? (
        <section className="container-site pt-12 md:pt-20" aria-labelledby="other-news">
          <div className="mb-10 flex flex-col gap-4">
            <Eyebrow>Читайте також</Eyebrow>
            <h2 id="other-news" className="display text-[clamp(1.75rem,3.5vw,3rem)]">
              Інші новини
            </h2>
          </div>
          <PostGrid posts={others.docs} />
        </section>
      ) : null}
    </article>
  )
}
