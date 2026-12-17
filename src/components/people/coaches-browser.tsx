'use client'

import { MapPinIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { EmptyState } from '@/components/site/page-header'
import { cn } from '@/lib/utils'
import type { Location, Person, Team } from '@/payload-types'

import { PersonCard } from './person-card'

export type CoachEntry = { person: Person; teams: Team[]; locations: Location[] }

/**
 * Локації — фільтр-«пігулки» (план 005): клік показує тренерів локації, «Усі» знімає фільтр.
 * Початкова локація може прийти з URL (?location=<slug>, напр. з блоку запису у футері).
 */
export function CoachesBrowser({ coaches, locations }: { coaches: CoachEntry[]; locations: Location[] }) {
  const [selected, setSelectedState] = useState<number | null>(null)

  useEffect(() => {
    const sync = () => {
      const slug = new URLSearchParams(window.location.search).get('location')
      setSelectedState(locations.find((l) => l.slug === slug)?.id ?? null)
    }
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [locations])

  const setSelected = (id: number | null) => {
    setSelectedState(id)
    const url = new URL(window.location.href)
    const slug = locations.find((l) => l.id === id)?.slug
    if (slug) url.searchParams.set('location', slug)
    else url.searchParams.delete('location')
    window.history.replaceState(window.history.state, '', url)
  }

  const visible = useMemo(
    () => (selected === null ? coaches : coaches.filter((c) => c.locations.some((l) => l.id === selected))),
    [coaches, selected],
  )

  const chip = (active: boolean) =>
    cn(
      'label-mono inline-flex h-11 items-center gap-2 rounded-full px-5 text-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60',
      active ? 'bg-primary text-primary-foreground' : 'border bg-background hover:border-primary hover:text-primary',
    )

  return (
    <div className="container-site">
      {locations.length > 1 ? (
        <div className="mb-10 flex flex-wrap items-center gap-3" role="group" aria-label="Локації тренувань">
          <button type="button" aria-pressed={selected === null} onClick={() => setSelected(null)} className={chip(selected === null)}>
            Усі локації · {coaches.length}
          </button>
          {locations.map((loc) => {
            const active = selected === loc.id
            return (
              <button
                key={loc.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(active ? null : loc.id)}
                className={chip(active)}
              >
                <MapPinIcon className="size-3.5" aria-hidden />
                {loc.name}
                <span className="opacity-60">{loc.address}</span>
              </button>
            )
          })}
          <p className="sr-only" aria-live="polite">
            Показано тренерів: {visible.length}
          </p>
        </div>
      ) : null}

      {visible.length === 0 ? (
        <EmptyState>{coaches.length ? 'На цій локації тренерів поки немає.' : 'Інформацію про тренерів буде додано найближчим часом.'}</EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {visible.map((c, i) => (
            <PersonCard key={c.person.id} person={c.person} variant="coach" teams={c.teams} locations={c.locations} priority={i < 3} />
          ))}
        </div>
      )}
    </div>
  )
}
