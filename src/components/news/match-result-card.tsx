import type { MatchResultBlock } from '@/payload-types'

export function MatchResultCard(props: MatchResultBlock) {
  const { competition, homeTeam, awayTeam, homeScore, awayScore, penalties, goals, lineup, headCoach, coach } = props
  return (
    <section className="bg-card not-prose my-6 overflow-hidden rounded-xl border text-base" aria-label={`${homeTeam} – ${awayTeam}`}>
      {competition ? <div className="bg-secondary text-secondary-foreground px-5 py-2 text-sm font-medium">{competition}</div> : null}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 py-5">
        <span className="text-right font-bold">{homeTeam}</span>
        <span className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-2xl font-bold tabular-nums">
          {homeScore}:{awayScore}
        </span>
        <span className="font-bold">{awayTeam}</span>
      </div>
      {penalties ? <p className="text-muted-foreground -mt-3 pb-3 text-center text-sm">Пенальті: {penalties}</p> : null}
      {goals || lineup || headCoach || coach ? (
        <dl className="grid gap-2 border-t px-5 py-4 text-sm">
          {goals ? (
            <div>
              <dt className="inline font-bold">Голи: </dt>
              <dd className="inline">{goals}</dd>
            </div>
          ) : null}
          {lineup ? (
            <div>
              <dt className="inline font-bold">Склад: </dt>
              <dd className="inline">{lineup}</dd>
            </div>
          ) : null}
          {headCoach ? (
            <div>
              <dt className="inline font-bold">Головний тренер: </dt>
              <dd className="inline">{headCoach}</dd>
            </div>
          ) : null}
          {coach ? (
            <div>
              <dt className="inline font-bold">Тренер: </dt>
              <dd className="inline">{coach}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </section>
  )
}
