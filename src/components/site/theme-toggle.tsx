'use client'

import { MoonIcon, SunIcon } from 'lucide-react'
import { useSyncExternalStore } from 'react'

import { cn } from '@/lib/utils'

export const THEME_KEY = 'fcd-theme'

/**
 * Скрипт у <head>: ставить клас `dark` до першого малювання (без «блимання»).
 * За замовчуванням світла тема; вибір зберігається в localStorage.
 */
export const themeInitScript = `try{if(localStorage.getItem('${THEME_KEY}')==='dark')document.documentElement.classList.add('dark')}catch(e){}`

// Джерело правди — клас `dark` на <html>; стежимо за ним через MutationObserver
function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => mo.disconnect()
}
const getSnapshot = () => document.documentElement.classList.contains('dark')
const getServerSnapshot = () => false

export function ThemeToggle({ className }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light')
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
      title={dark ? 'Світла тема' : 'Темна тема'}
      className={cn(
        'hover:text-primary relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border transition-colors',
        className,
      )}
    >
      <SunIcon className={cn('size-[18px] transition-all duration-300', dark ? 'translate-y-0 rotate-0' : '-translate-y-8 rotate-90')} aria-hidden />
      <MoonIcon
        className={cn('absolute size-[18px] transition-all duration-300', dark ? 'translate-y-8 -rotate-90' : 'translate-y-0 rotate-0')}
        aria-hidden
      />
    </button>
  )
}
