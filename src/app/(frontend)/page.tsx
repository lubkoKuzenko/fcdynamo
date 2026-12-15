import { ArrowDownIcon } from 'lucide-react'
import Image from 'next/image'

import { PostGrid } from '@/components/news/post-card'
import { Eyebrow, PillLink } from '@/components/site/kit'
import { getPayloadClient } from '@/lib/payload'
import type { Post } from '@/payload-types'

import heroImage from '@/assets/hero.jpg'

/** 1 тренер, 2 тренери, 5 тренерів */
function plural(n: number, [one, few, many]: [string, string, string]) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

const FEATURES = [
  {
    title: 'Ліцензовані тренери',
    text: 'Заняття ведуть тренери з досвідом роботи з дітьми та юнаками — від перших кроків з м’ячем до виступів у лігах.',
  },
  {
    title: 'Футбол від 4 до 17 років',
    text: 'Команди за роком народження: кожен гравець тренується з однолітками й росте разом зі своєю командою.',
  },
  {
    title: 'Турніри й ліги',
    text: 'Вища ліга НЛМ, Прем’єр-ліга ЛАФ, Кубок Львівщини, всеукраїнські та міжнародні турніри.',
  },
  {
    title: 'Футбольна родина',
    text: 'Кубок батьків, благодійні збори й спільні свята — «біло-синя» родина, у якій батьки теж грають.',
  },
]

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [posts, coaches, locations] = await Promise.all([
    payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 6,
      depth: 1,
    }),
    payload.count({ collection: 'people', where: { 'coaching.isCoach': { equals: true } } }),
    payload.count({ collection: 'locations' }),
  ])

  const stats = [
    { value: '4–17', label: 'років' },
    coaches.totalDocs ? { value: String(coaches.totalDocs), label: plural(coaches.totalDocs, ['тренер', 'тренери', 'тренерів']) } : null,
    locations.totalDocs ? { value: String(locations.totalDocs), label: plural(locations.totalDocs, ['локація', 'локації', 'локацій']) } : null,
  ].filter((s): s is { value: string; label: string } => Boolean(s))

  return (
    <>
      {/* 1. Перший екран: фото на весь екран, градієнти від фону, заголовок-«плакат» */}
      <section className="relative isolate flex min-h-svh flex-col overflow-hidden bg-dynamo-ink text-white" aria-labelledby="hero-title">
        <Image
          src={heroImage}
          alt="Юні гравці «Динамо» Львів піднімають кубок"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="-z-20 object-cover object-[50%_30%]"
        />
        {/* Затемнення фото однакове в обох темах, щоб білий текст читався */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/10" aria-hidden />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/50 via-transparent to-transparent" aria-hidden />
        <div className="texture -z-10" />

        <div className="container-site flex flex-1 flex-col justify-between gap-16 pt-32 pb-10 md:pt-40 md:pb-14">
          <h1 id="hero-title" className="display text-[clamp(2.25rem,9.5vw,10rem)] drop-shadow-[0_4px_24px_rgb(0_0_0/0.35)] lg:text-right">
            «Динамо»
            <br />
            <span className="mt-[0.06em] inline-block rounded-[0.08em] bg-dynamo px-[0.12em] pb-[0.04em]">Львів</span>
          </h1>

          <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,34rem)_1fr]">
            <div className="flex flex-col gap-5">
              <Eyebrow className="text-white/85">Дитячо-юнацька футбольна академія</Eyebrow>
              <p className="text-xl leading-relaxed md:text-2xl">
                Футбол від 4 до 17 років: ліцензовані тренери, якісні тренування, всеукраїнські та міжнародні турніри.
              </p>
              <div className="flex flex-wrap gap-3">
                <PillLink href="/coaches" className="bg-dynamo text-white hover:bg-white hover:text-dynamo">
                  Знайти тренера
                </PillLink>
                <PillLink href="#news" variant="glass">
                  Новини
                </PillLink>
              </div>
            </div>

            <div className="flex items-end justify-between gap-8 lg:justify-end">
              <dl className="flex gap-8 md:gap-12">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse">
                    <dt className="label-mono mt-2 text-xs text-white/75">{s.label}</dt>
                    <dd className="display text-4xl tracking-[-0.04em] md:text-5xl">{s.value}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="#about"
                aria-label="Гортати вниз"
                className="hidden size-14 shrink-0 place-items-center rounded-full border border-white/25 transition-colors hover:bg-white/10 md:grid lg:ml-12"
              >
                <ArrowDownIcon className="size-5 animate-bounce" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Про академію: центрована заява + чотири пронумеровані картки */}
      <section id="about" className="section-y relative" aria-labelledby="about-title">
        <div className="texture" />
        <div className="container-site relative">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <Eyebrow>Про академію</Eyebrow>
            <h2 id="about-title" className="mt-6 text-3xl leading-tight font-bold tracking-[-0.02em] md:text-5xl">
              Ми — футбольна академія, де кожна дитина грає впевнено, а кожна команда стає{' '}
              <span className="text-primary">родиною</span>.
            </h2>
          </div>
          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <li key={f.title} className="bg-muted relative flex flex-col gap-4 overflow-hidden rounded-[var(--radius-card)] p-6 pb-8">
                <span className="label-mono border-primary text-primary grid size-9 place-items-center rounded-full border text-xs">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="display mt-6 text-xl tracking-[-0.03em]">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Блог: останні новини */}
      <section id="news" className="relative" aria-labelledby="news-title">
        <div className="container-site">
          <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-5">
              <Eyebrow>Блог академії</Eyebrow>
              <h2 id="news-title" className="display text-[clamp(2rem,4.5vw,3.75rem)]">
                Новини
              </h2>
            </div>
            <PillLink href="/news" variant="secondary" arrow>
              Усі новини
            </PillLink>
          </div>
          {posts.docs.length ? (
            <PostGrid posts={posts.docs as Post[]} />
          ) : (
            <p className="label-mono text-muted-foreground text-sm">Новин поки немає.</p>
          )}
        </div>
      </section>
    </>
  )
}
