'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

import { cn } from '@/lib/utils'

export function LoadingImage({ alt, skeleton = true, onLoad, ...props }: ImageProps & { skeleton?: boolean }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <>
      <Image
        {...props}
        alt={alt}
        onLoad={(e) => {
          setLoaded(true)
          onLoad?.(e)
        }}
      />
      {skeleton ? (
        <span
          className={cn(
            'skeleton pointer-events-none absolute inset-0 transition-opacity duration-500',
            loaded && 'opacity-0',
          )}
          aria-hidden
        />
      ) : null}
    </>
  )
}
