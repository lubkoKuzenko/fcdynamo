'use client'

import { CheckIcon, LinkIcon } from 'lucide-react'
import { useState } from 'react'

import { pillClass, SocialIcon } from '@/components/site/kit'

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const u = encodeURIComponent(url)
  const cls = pillClass('secondary', 'h-10 gap-2 px-4 text-xs')
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="label-mono text-muted-foreground mr-2 text-xs">Поділитися:</span>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer" className={cls}>
        <SocialIcon platform="facebook" /> Facebook
      </a>
      <a href={`https://t.me/share/url?url=${u}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer" className={cls}>
        <SocialIcon platform="telegram" /> Telegram
      </a>
      <button
        type="button"
        className={cls}
        onClick={async () => {
          await navigator.clipboard.writeText(url)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
      >
        {copied ? <CheckIcon className="size-4" /> : <LinkIcon className="size-4" />}
        {copied ? 'Скопійовано' : 'Посилання'}
      </button>
    </div>
  )
}
