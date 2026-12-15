'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'

import { pillClass } from './kit'
import { MobileNav } from './mobile-nav'
import { ThemeToggle } from './theme-toggle'

type NavItem = { label: string; href: string }

/** Плаваюча шапка-«острів»: щільна в обох темах, після прокрутки трохи стискається. */
export function HeaderShell({ nav }: { nav: NavItem[] }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <header className={cn('fixed inset-x-0 top-0 z-40 transition-[padding] duration-300', scrolled ? 'pt-2' : 'pt-3 md:pt-5')}>
      <div className="container-site">
        <div
          className={cn(
            'bg-background/95 flex items-center gap-3 rounded-full border pr-2 pl-2 backdrop-blur-xl transition-all duration-300 md:gap-6',
            scrolled ? 'h-14 shadow-xl shadow-black/10 md:h-16' : 'h-16 shadow-lg shadow-black/5 md:h-[4.5rem]',
          )}
        >
          <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="ФК «Динамо» Львів — на головну">
            <Image
              src="/brand/logo.png"
              alt=""
              width={56}
              height={56}
              priority
              className={cn(
                'ring-primary/25 rounded-full ring-2 transition-all duration-300 group-hover:ring-primary',
                scrolled ? 'size-10 md:size-11' : 'size-12 md:size-14',
              )}
            />
            <span className="flex flex-col leading-none">
              <span className="display text-[15px] tracking-[-0.02em] md:text-base">«Динамо» Львів</span>
              <span className="label-mono text-muted-foreground mt-1 hidden text-[10px] sm:block">Футбольна академія</span>
            </span>
          </Link>

          <nav aria-label="Головне меню" className="mx-auto hidden md:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => {
                const active = isActive(item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'rounded-full px-4 py-2.5 text-[15px] font-bold tracking-wide uppercase transition-colors',
                        active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted hover:text-primary',
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <ThemeToggle />
            <Link href="/coaches" className={pillClass('primary', 'hidden h-11 px-5 text-xs lg:inline-flex')}>
              Записатися
            </Link>
            <MobileNav items={nav} />
          </div>
        </div>
      </div>
    </header>
  )
}
