import { ArrowUpRightIcon } from 'lucide-react'
import type { Metadata } from 'next'

import { MediaImage } from '@/components/media-image'
import { pillClass } from '@/components/site/kit'
import { EmptyState, PageHeader } from '@/components/site/page-header'
import { FOOTER_DEFAULTS } from '@/globals/Footer'
import { getPayloadClient } from '@/lib/payload'
import { cn } from '@/lib/utils'
import type { Partner } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Наші партнери',
  description: 'Партнери ДЮФА «Динамо» Львів — компанії й організації, які підтримують дитячий футбол у Львові.',
  alternates: { canonical: '/partners' },
}

const domainOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function PartnerTile({ partner }: { partner: Partner }) {
  const dark = partner.tile === 'dark'
  return (
    <li>
      <a
        href={partner.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group bg-background hover:border-primary focus-visible:ring-ring/60 flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border outline-none transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10 focus-visible:ring-[3px]"
      >
        {/* Логотипи розраховані на білий фон, тож плитка світла в обох темах (темна — для чорних логотипів) */}
        <div className={cn('relative aspect-[3/2] overflow-hidden', dark ? 'bg-black' : 'bg-white')}>
          <div className="absolute inset-10 transition-transform duration-500 group-hover:scale-110 md:inset-14">
            <MediaImage media={partner.logo} sizes="(min-width: 1280px) 20vw, (min-width: 640px) 33vw, 80vw" className="object-contain" />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-between gap-4 border-t p-5">
          <div className="min-w-0">
            <p className="leading-tight font-bold">{partner.name}</p>
            <p className="label-mono text-muted-foreground mt-1 truncate text-xs">{domainOf(partner.url)}</p>
            {partner.description ? <p className="text-muted-foreground mt-2 text-sm">{partner.description}</p> : null}
          </div>
          <span className="group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary grid size-10 shrink-0 place-items-center rounded-full border transition-colors">
            <ArrowUpRightIcon className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
          </span>
          <span className="sr-only">(відкривається в новому вікні)</span>
        </div>
      </a>
    </li>
  )
}

export default async function PartnersPage() {
  const payload = await getPayloadClient()
  const [{ docs: partners }, footer] = await Promise.all([
    payload.find({ collection: 'partners', where: { isActive: { equals: true } }, sort: 'order', limit: 100, depth: 1 }),
    payload.findGlobal({ slug: 'footer', depth: 0 }),
  ])
  const facebookUrl = footer?.facebookUrl || FOOTER_DEFAULTS.facebookUrl

  return (
    <>
      <PageHeader
        title="Партнери"
        eyebrow="Наші партнери"
        description="Компанії й організації, які підтримують дитячий футбол у Львові та допомагають «Динамо» рости."
      />
      {partners.length === 0 ? (
        <EmptyState>Інформацію про партнерів буде додано найближчим часом.</EmptyState>
      ) : (
        <div className="container-site">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
            {partners.map((p) => (
              <PartnerTile key={p.id} partner={p} />
            ))}
            <li className="sm:col-span-2">
              <div className="bg-dynamo-ink relative flex h-full min-h-72 flex-col justify-between gap-8 overflow-hidden rounded-[var(--radius-card)] p-8 text-white md:p-10">
                <div className="bg-dynamo absolute -top-24 -right-24 size-72 rounded-full opacity-60 blur-3xl" aria-hidden />
                <div className="relative">
                  <p className="label-mono text-xs text-white/70">Співпраця</p>
                  <h2 className="display mt-4 text-[clamp(1.75rem,3vw,2.75rem)]">Стати партнером</h2>
                  <p className="mt-4 max-w-md text-white/80">
                    Підтримайте дитячо-юнацький футбол у Львові: турніри, форму, поїздки й тренування юних «динамівців».
                  </p>
                </div>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={pillClass('glass', 'relative w-fit')}
                >
                  Написати нам <ArrowUpRightIcon className="size-4" aria-hidden />
                </a>
              </div>
            </li>
          </ul>
        </div>
      )}
    </>
  )
}
