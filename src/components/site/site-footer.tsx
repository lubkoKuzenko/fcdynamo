import { ArrowRightIcon, ArrowUpRightIcon, MapPinIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { MediaImage } from '@/components/media-image'
import { FOOTER_DEFAULTS } from '@/globals/Footer'
import { DEFAULT_NAV } from '@/globals/Header'
import { getPayloadClient } from '@/lib/payload'
import { cn } from '@/lib/utils'
import type { Partner } from '@/payload-types'

import matchPhoto from '@/assets/match.jpg'

import { Eyebrow, SocialIcon } from './kit'

/** 1 тренер, 2 тренери, 5 тренерів */
function coachesLabel(n: number) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return `${n} тренер`
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} тренери`
  return `${n} тренерів`
}

/** Біжуча стрічка логотипів партнерів (як блок «Наші партнери» старого сайту). */
function PartnersStrip({ partners }: { partners: Partner[] }) {
  const row = (hidden?: boolean) => (
    <ul className="flex shrink-0 items-center gap-4 pr-4" aria-hidden={hidden}>
      {partners.map((p) => (
        <li key={p.id}>
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={hidden ? -1 : undefined}
            aria-label={`${p.name} (відкривається в новому вікні)`}
            className={cn(
              'group/logo relative block h-20 w-44 overflow-hidden rounded-[var(--radius-card)] border transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:shadow-lg',
              p.tile === 'dark' ? 'bg-black' : 'bg-white',
            )}
          >
            <span className="absolute inset-3 grayscale transition-[filter] duration-300 group-hover/logo:grayscale-0">
              <MediaImage media={p.logo} sizes="176px" className="object-contain" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="group/strip -my-6 overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <div className="animate-marquee flex w-max group-hover/strip:[animation-play-state:paused]">
        {row()}
        {row(true)}
      </div>
    </div>
  )
}

export async function SiteFooter() {
  const payload = await getPayloadClient()
  const [footer, header, partners, locations, teams] = await Promise.all([
    payload.findGlobal({ slug: 'footer', depth: 0 }),
    payload.findGlobal({ slug: 'header', depth: 0 }),
    payload.find({ collection: 'partners', where: { isActive: { equals: true } }, sort: 'order', limit: 50, depth: 1 }),
    payload.find({ collection: 'locations', sort: 'order', limit: 20, depth: 0 }),
    payload.find({ collection: 'teams', where: { isActive: { equals: true } }, limit: 500, depth: 0, select: { location: true, coaches: true } }),
  ])
  const copyright = (footer?.copyright || FOOTER_DEFAULTS.copyright).replace('{year}', String(new Date().getFullYear()))
  const facebookUrl = footer?.facebookUrl || FOOTER_DEFAULTS.facebookUrl
  const nav = header?.navItems?.length ? header.navItems : DEFAULT_NAV

  // Скільки різних тренерів працює на кожній локації (через команди — як на /coaches)
  const coachesAt = (locationId: number) =>
    new Set(
      teams.docs
        .filter((t) => (typeof t.location === 'object' ? t.location?.id : t.location) === locationId)
        .flatMap((t) => (t.coaches ?? []).map((c) => (typeof c === 'object' ? c.id : c))),
    ).size

  return (
    <footer className="mt-24 md:mt-36">
      {/* 1. Запис на тренування: конкретні локації з адресами й кількістю тренерів */}
      <section className="container-site" aria-labelledby="enroll-title">
        <div className="bg-dynamo relative isolate grid overflow-hidden rounded-[var(--radius-card)] text-white grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
          <div className="flex min-w-0 flex-col p-6 sm:p-8 md:p-12 lg:p-14">
            <Eyebrow className="text-white/80 [&>span]:bg-white">Запис на тренування</Eyebrow>
            <h2 id="enroll-title" className="display mt-5 text-[clamp(1.6rem,4vw,3.5rem)] break-words">
              Запишіть дитину на тренування
            </h2>
            <p className="mt-5 max-w-lg text-lg text-white/80">
              Футбол для дітей від 4 до 17 років. Оберіть найближчу локацію — тренер підбере команду за віком.
            </p>

            {locations.docs.length ? (
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {locations.docs.map((l) => {
                  const n = coachesAt(l.id)
                  return (
                    <li key={l.id}>
                      <Link
                        href={l.slug ? `/coaches?location=${l.slug}` : '/coaches'}
                        className="group hover:text-dynamo flex h-full flex-col gap-3 rounded-[var(--radius-card)] bg-white/10 p-5 backdrop-blur transition-colors hover:bg-white"
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-2 text-xl font-bold">
                            <MapPinIcon className="size-5" aria-hidden />
                            {l.name}
                          </span>
                          <ArrowRightIcon className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                        </span>
                        <span className="label-mono text-xs opacity-75">{l.address}</span>
                        {n ? <span className="label-mono mt-auto text-xs">{coachesLabel(n)}</span> : null}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : null}

            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="label-mono mt-8 inline-flex w-fit items-center gap-2 text-sm text-white/80 underline-offset-4 hover:text-white hover:underline"
            >
              <SocialIcon platform="facebook" /> Або напишіть нам у Facebook
            </a>
          </div>

          <div className="relative min-h-64 lg:min-h-full">
            <Image
              src={matchPhoto}
              alt="Гравець «Динамо» Львів веде м’яч під час матчу"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-[60%_40%]"
            />
            <div className="from-dynamo absolute inset-0 bg-gradient-to-b to-transparent to-40% lg:bg-gradient-to-r" aria-hidden />
          </div>
        </div>
      </section>

      {/* 2. Наші партнери */}
      {partners.docs.length ? (
        <section className="mt-16 md:mt-24" aria-labelledby="partners-strip-title">
          <div className="container-site mb-6 flex items-end justify-between gap-4">
            <div>
              <Eyebrow>Нас підтримують</Eyebrow>
              <h2 id="partners-strip-title" className="display mt-3 text-2xl tracking-[-0.03em] md:text-3xl">
                Наші партнери
              </h2>
            </div>
            <Link href="/partners" className="label-mono hover:text-primary inline-flex items-center gap-1.5 text-sm transition-colors">
              Усі партнери <ArrowUpRightIcon className="size-4" aria-hidden />
            </Link>
          </div>
          <PartnersStrip partners={partners.docs} />
        </section>
      ) : null}

      {/* 3. Футер */}
      <div className="bg-brand-footer text-brand-footer-foreground mt-16 md:mt-24">
        <div className="container-site grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr] md:py-16">
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-3" aria-label="На головну">
              <Image src="/brand/logo.png" alt="" width={48} height={48} className="rounded-full" />
              <span className="display text-lg tracking-[-0.02em]">«Динамо» Львів</span>
            </Link>
            <p className="max-w-sm opacity-70">Дитячо-юнацька футбольна академія. Футбол від 4 до 17 років.</p>
          </div>
          <nav aria-label="Меню у футері">
            <p className="label-mono mb-4 text-sm opacity-60">Сторінки</p>
            <ul className="space-y-2">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-opacity hover:opacity-70">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="label-mono mb-4 text-sm opacity-60">Ми в мережі</p>
            <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-opacity hover:opacity-70">
              <SocialIcon platform="facebook" /> Facebook
            </a>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="container-site label-mono py-6 text-xs leading-relaxed opacity-60">
            {copyright} При використанні матеріалів сайту посилання на fcdynamo.lviv.ua обов’язкове.
          </p>
        </div>
      </div>
    </footer>
  )
}
