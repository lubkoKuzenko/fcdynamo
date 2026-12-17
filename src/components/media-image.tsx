import type { Media } from '@/payload-types'
import { cn } from '@/lib/utils'

import { LoadingImage } from './loading-image'

type Size = keyof NonNullable<Media['sizes']>

function versioned(src: string, updatedAt?: string | null) {
  if (!updatedAt) return src
  const v = Date.parse(updatedAt)
  return Number.isNaN(v) ? src : `${src}${src.includes('?') ? '&' : '?'}v=${v.toString(36)}`
}

/** Зображення з колекції Media: бере потрібний розмір, focal point і alt. */
export function MediaImage({
  media,
  size,
  sizes,
  className,
  priority,
  fill = true,
  position,
  skeleton = true,
}: {
  media: Media | number | null | undefined
  size?: Size
  sizes?: string
  className?: string
  priority?: boolean
  fill?: boolean
  /** Перекриває focal point, напр. «50% 20%» для портретів у низьких кадрах. */
  position?: string
  skeleton?: boolean
}) {
  if (!media || typeof media === 'number') return null
  const variant = size ? media.sizes?.[size] : undefined
  const raw = variant?.url || media.url
  if (!raw) return null
  const src = versioned(raw, media.updatedAt)
  const hasFocal = media.focalX != null && (media.focalX !== 50 || media.focalY !== 50)
  const objectPosition = !hasFocal && position ? position : `${media.focalX ?? 50}% ${media.focalY ?? 50}%`
  return fill ? (
    <LoadingImage
      src={src}
      alt={media.alt}
      fill
      sizes={sizes}
      priority={priority}
      skeleton={skeleton}
      className={cn('object-cover', className)}
      style={{ objectPosition }}
    />
  ) : (
    <LoadingImage
      src={src}
      alt={media.alt}
      width={variant?.width || media.width || 800}
      height={variant?.height || media.height || 600}
      sizes={sizes}
      priority={priority}
      skeleton={skeleton}
      className={className}
    />
  )
}
