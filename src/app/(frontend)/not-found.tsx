import { Eyebrow, PillLink } from '@/components/site/kit'

export default function NotFound() {
  return (
    <section className="container-site flex min-h-[70svh] flex-col items-center justify-center pt-36 text-center">
      <Eyebrow>Помилка 404</Eyebrow>
      <h1 className="display text-primary mt-6 text-[clamp(4rem,14vw,10rem)]">404</h1>
      <p className="text-muted-foreground mt-4 text-lg">Сторінку не знайдено. Можливо, її перенесли або видалили.</p>
      <PillLink href="/" className="mt-8">
        На головну
      </PillLink>
    </section>
  )
}
