import { PhoneIcon } from 'lucide-react'

import { MediaImage } from '@/components/media-image'
import { SOCIAL_LABELS, SocialIcon } from '@/components/site/kit'
import { displayPhone, normalizePhone } from '@/lib/format'
import type { Location, Person, Team } from '@/payload-types'

function Initials({ person }: { person: Person }) {
  return (
    <div className="display text-foreground/20 absolute inset-0 grid place-items-center text-7xl">
      {person.lastName?.[0]}
      {person.firstName?.[0]}
    </div>
  )
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap gap-x-1.5">
      <dt className="opacity-60">{label}:</dt>
      <dd>{children}</dd>
    </div>
  )
}

const roundBtn =
  'bg-primary text-primary-foreground hover:bg-foreground hover:text-background grid size-10 shrink-0 place-items-center rounded-full transition-colors'

/** Картка людини: `coach` для /coaches, `leader` для /leadership (плани 004, 005). */
export function PersonCard({
  person,
  variant,
  teams = [],
  locations = [],
  priority = false,
}: {
  person: Person
  variant: 'leader' | 'coach'
  teams?: Team[]
  locations?: Location[]
  /** Перший ряд карток — над згином, вантажимо одразу (LCP) */
  priority?: boolean
}) {
  const role = variant === 'leader' ? person.leadership?.position : person.coaching?.title
  const phone = variant === 'coach' ? normalizePhone(person.coaching?.phone) : null
  const rest = [person.firstName, person.middleName].filter(Boolean).join(' ')
  const name = person.fullName || person.lastName

  return (
    <article className="bg-muted group relative flex flex-col overflow-hidden rounded-[var(--radius-card)]">
      <div className="relative h-[26rem] overflow-hidden md:h-[28rem] xl:h-[31rem]">
        {person.photo && typeof person.photo === 'object' ? (
          <MediaImage
            media={person.photo}
            size="portrait"
            position="50% 22%"
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <Initials person={person} />
        )}
        {role ? (
          <span className="label-mono bg-background/70 absolute top-4 left-4 rounded-full px-3 py-1 text-xs backdrop-blur-md">{role}</span>
        ) : null}
      </div>

      <div className="relative flex flex-1 items-end justify-between gap-4 p-5">
        <div className="min-w-0">
          <h3 className="text-xl leading-tight font-bold uppercase">
            {person.lastName} <span className="font-normal normal-case">{rest}</span>
          </h3>
          <dl className="label-mono text-foreground/90 mt-3 space-y-1 text-xs">
            {teams.length ? <Meta label="Команди">{teams.map((t) => t.birthYear).join(', ')} р.н.</Meta> : null}
            {locations.length ? <Meta label="Локація">{locations.map((l) => l.address).join(' · ')}</Meta> : null}
            {phone ? (
              <Meta label="Телефон">
                <a href={`tel:${phone}`} className="hover:text-primary transition-colors">
                  {displayPhone(phone)}
                </a>
              </Meta>
            ) : null}
          </dl>
        </div>

        <div className="flex shrink-0 gap-2">
          {person.socials?.map((s) => (
            <a
              key={s.id ?? s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${SOCIAL_LABELS[s.platform]}: ${name}`}
              className={phone ? 'bg-background hover:text-primary grid size-10 place-items-center rounded-full border transition-colors' : roundBtn}
            >
              <SocialIcon platform={s.platform} />
            </a>
          ))}
          {phone ? (
            <a href={`tel:${phone}`} aria-label={`Зателефонувати: ${name}`} className={roundBtn}>
              <PhoneIcon className="size-4" aria-hidden />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  )
}
