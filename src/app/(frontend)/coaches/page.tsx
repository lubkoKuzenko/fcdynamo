import type { Metadata } from 'next'

import { type CoachEntry, CoachesBrowser } from '@/components/people/coaches-browser'
import { PageHeader } from '@/components/site/page-header'
import { getPayloadClient } from '@/lib/payload'
import type { Location } from '@/payload-types'
import { getSiteUrl } from '@/lib/site-url'

export const metadata: Metadata = {
  title: 'Тренери',
  description:
    'Тренерський штаб ДЮФА «Динамо» Львів: команди, локації тренувань і контакти тренерів.',
  alternates: { canonical: '/coaches' },
}

export default async function CoachesPage({
  searchParams,
}: {
  searchParams: Promise<{ location?: string }>
}) {
  const { location: locationSlug } = await searchParams
  const payload = await getPayloadClient()
  const [people, teams, locations] = await Promise.all([
    payload.find({
      collection: 'people',
      where: { 'coaching.isCoach': { equals: true } },
      sort: 'coaching.order',
      limit: 200,
      depth: 1,
      select: { teams: false },
    }),
    payload.find({
      collection: 'teams',
      where: { isActive: { equals: true } },
      sort: 'birthYear',
      limit: 500,
      depth: 1,
    }),
    payload.find({ collection: 'locations', sort: 'order', limit: 50, depth: 0 }),
  ])

  // Команди й локації тренера беремо з колекції «Команди» (одне місце редагування)
  const coaches: CoachEntry[] = people.docs.map((person) => {
    const own = teams.docs.filter((t) =>
      t.coaches?.some((c) => (typeof c === 'object' ? c.id : c) === person.id),
    )
    const locs = new Map<number, Location>()
    for (const t of own)
      if (t.location && typeof t.location === 'object') locs.set(t.location.id, t.location)
    return { person, teams: own, locations: [...locs.values()] }
  })

  const site = getSiteUrl()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsOrganization',
    name: 'ДЮФА «Динамо» Львів',
    url: site,
    location: locations.docs.map((l) => ({ '@type': 'Place', name: l.name, address: l.address })),
    employee: coaches.map(({ person }) => ({
      '@type': 'Person',
      name: person.fullName,
      jobTitle: person.coaching?.title,
      telephone: person.coaching?.phone || undefined,
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHeader
        title="Тренери"
        eyebrow="Тренерський штаб"
        description="Ліцензовані тренери академії: команди від 4 до 17 років на двох локаціях Львова. Оберіть локацію й зателефонуйте тренеру, щоб записатися."
      />
      <CoachesBrowser
        coaches={coaches}
        locations={locations.docs}
        initialLocation={locations.docs.find((l) => l.slug === locationSlug)?.id ?? null}
      />
    </>
  )
}
