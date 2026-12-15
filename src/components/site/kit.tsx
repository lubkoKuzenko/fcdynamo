import { ArrowUpRightIcon } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

/** Мітка над заголовком секції: моно, ВЕЛИКИМИ, з акцентною крапкою. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('label-mono text-muted-foreground flex items-center gap-2 text-sm', className)}>
      <span className="bg-primary size-1.5 rounded-full" aria-hidden />
      {children}
    </p>
  )
}

const pill =
  'group/pill label-mono inline-flex h-12 items-center justify-center gap-3 rounded-full px-6 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60'

const variants = {
  primary: 'bg-primary text-primary-foreground shadow-sm hover:bg-foreground hover:text-background',
  secondary: 'border bg-background text-foreground hover:border-primary hover:text-primary',
  /** Над фото: напівпрозора «скляна» */
  glass: 'bg-white/15 text-white backdrop-blur-xl hover:bg-white/25',
}

/** Стрілка, що «вилітає» вгору-вправо і повертається знизу при наведенні. */
function SlidingArrow() {
  return (
    <span className="relative size-4 overflow-hidden" aria-hidden>
      <ArrowUpRightIcon className="absolute inset-0 size-4 transition-transform duration-300 group-hover/pill:translate-x-4 group-hover/pill:-translate-y-4" />
      <ArrowUpRightIcon className="absolute inset-0 size-4 -translate-x-4 translate-y-4 transition-transform duration-300 group-hover/pill:translate-0" />
    </span>
  )
}

type PillProps = {
  variant?: keyof typeof variants
  arrow?: boolean
  className?: string
  children: ReactNode
}

/** Кнопка-«пігулка» як посилання (внутрішнє або зовнішнє, зокрема tel:). */
export function PillLink({
  href,
  variant = 'primary',
  arrow = variant === 'primary',
  className,
  children,
  ...rest
}: PillProps & Omit<ComponentProps<'a'>, 'className' | 'children'> & { href: string }) {
  const cls = cn(pill, variants[variant], className)
  const inner = (
    <>
      {children}
      {arrow ? <SlidingArrow /> : null}
    </>
  )
  return href.startsWith('/') ? (
    <Link href={href} className={cls} {...rest}>
      {inner}
    </Link>
  ) : (
    <a href={href} className={cls} {...rest}>
      {inner}
    </a>
  )
}

export function pillClass(variant: keyof typeof variants = 'secondary', className?: string) {
  return cn(pill, variants[variant], className)
}

/** Іконки соцмереж (у lucide брендових іконок немає). */
export function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  const c = cn('size-4', className)
  switch (platform) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={c} aria-hidden>
          <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3Z" />
        </svg>
      )
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={c} aria-hidden>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={c} aria-hidden>
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
        </svg>
      )
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={c} aria-hidden>
          <path d="M21.4 4.3 2.9 11.4c-1.3.5-1.3 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.8-1.4-1.4ZM8.8 14l9.5-6c.5-.3.9-.1.5.2l-8 7.3-.3 3.4L8.8 14Z" />
        </svg>
      )
    default:
      return <ArrowUpRightIcon className={c} aria-hidden />
  }
}

export const SOCIAL_LABELS: Record<string, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  telegram: 'Telegram',
  tiktok: 'TikTok',
}
