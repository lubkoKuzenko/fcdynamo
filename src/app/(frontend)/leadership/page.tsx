import type { Metadata } from 'next'

import { PersonCard } from '@/components/people/person-card'
import { EmptyState, PageHeader } from '@/components/site/page-header'
import { getPayloadClient } from '@/lib/payload'
import type { Media } from '@/payload-types'
import { getSiteUrl } from '@/lib/site-url'

export const metadata: Metadata = {
  title: 'Керівництво',
  description: 'Керівництво футбольного клубу «Динамо» Львів.',
  alternates: { canonical: '/leadership' },
}

export default async function LeadershipPage() {
  const payload = await getPayloadClient()
  const { docs: people } = await payload.find({
    collection: 'people',
    where: { 'leadership.isLeader': { equals: true } },
    sort: 'leadership.order',
    limit: 100,
    depth: 1,
  })

  const site = getSiteUrl()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsOrganization',
    name: 'ДЮФА «Динамо» Львів',
    url: site,
    member: people.map((p) => ({
      '@type': 'Person',
      name: p.fullName,
      jobTitle: p.leadership?.position,
      image: (p.photo as Media | null)?.url
        ? new URL((p.photo as Media).url!, site).toString()
        : undefined,
      sameAs: p.socials?.map((s) => s.url),
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHeader
        title="Керівництво"
        eyebrow="Клуб"
        description="Люди, які ведуть ДЮФА «Динамо» Львів."
      />
      {people.length === 0 ? (
        <EmptyState>Інформацію про керівництво буде додано найближчим часом.</EmptyState>
      ) : (
        <div className="container-site grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {people.map((person, i) => (
            <PersonCard key={person.id} person={person} variant="leader" priority={i < 3} />
          ))}
        </div>
      )}
    </>
  )
}
