import { MediaImage } from '@/components/media-image'
import type { Media } from '@/payload-types'

/** Обкладинка новини: фото повністю (без обрізання) у рамці з тінню, з появою й відблиском при наведенні. */
export function CoverViewer({ media }: { media: Media }) {
  return (
    <div className="group animate-in fade-in zoom-in-95 slide-in-from-bottom-6 relative mx-auto w-fit max-w-full overflow-hidden rounded-[var(--radius-card)] shadow-2xl shadow-black/30 ring-1 ring-black/10 duration-700">
      <MediaImage
        media={media}
        size="hero"
        sizes="(min-width: 1440px) 1376px, 100vw"
        priority
        fill={false}
        className="block h-auto max-h-[78svh] w-auto max-w-full transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
      />
      {/* відблиск, що пробігає по фото при наведенні */}
      <span
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-[1.2s] ease-out group-hover:translate-x-full"
        aria-hidden
      />
    </div>
  )
}
