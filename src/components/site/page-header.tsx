import type { ReactNode } from 'react'

import { Eyebrow } from './kit'

/**
 * Внутрішній банер сторінки: мітка, величезний заголовок-«плакат» зліва,
 * опис і дії справа (на мобільному — стовпчиком).
 */
export function PageHeader({
  title,
  eyebrow,
  description,
  children,
}: {
  title: string
  eyebrow?: string
  description?: string
  children?: ReactNode
}) {
  return (
    <section className="relative overflow-hidden pt-32 pb-10 md:pt-40 md:pb-14">
      <div className="texture" />
      <div className="container-site relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <h1 className="display text-[clamp(2.25rem,5vw,4.25rem)]">{title}</h1>
        {eyebrow || description || children ? (
          <div className="flex max-w-md flex-col gap-4 lg:pb-3">
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            {description ? <p className="text-muted-foreground text-lg leading-relaxed">{description}</p> : null}
            {children}
          </div>
        ) : null}
      </div>
    </section>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="container-site">
      <div className="bg-muted text-muted-foreground label-mono rounded-[var(--radius-card)] border border-dashed p-10 text-center text-sm">
        {children}
      </div>
    </div>
  )
}
