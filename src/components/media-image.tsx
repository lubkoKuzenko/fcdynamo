import Image from 'next/image'

import type { Media } from '@/payload-types'
import { cn } from '@/lib/utils'

type Size = keyof NonNullable<Media['sizes']>

/** Зображення з колекції Media: бере потрібний розмір, focal point і alt. */
export function MediaImage({
  media,
  size,
  sizes,
  className,
  priority,
  fill = true,
  position,
}: {
  media: Media | number | null | undefined
  size?: Size
  sizes?: string
  className?: string
  priority?: boolean
  fill?: boolean
  /** Перекриває focal point, напр. «50% 20%» для портретів у низьких кадрах. */
  position?: string
}) {
  if (!media || typeof media === 'number') return null
  const variant = size ? media.sizes?.[size] : undefined
  const src = variant?.url || media.url
  if (!src) return null
  const hasFocal = media.focalX != null && (media.focalX !== 50 || media.focalY !== 50)
  const objectPosition = !hasFocal && position ? position : `${media.focalX ?? 50}% ${media.focalY ?? 50}%`
  return fill ? (
    <Image src={src} alt={media.alt} fill sizes={sizes} priority={priority} className={cn('object-cover', className)} style={{ objectPosition }} />
  ) : (
    <Image
      src={src}
      alt={media.alt}
      width={variant?.width || media.width || 800}
      height={variant?.height || media.height || 600}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  )
}
