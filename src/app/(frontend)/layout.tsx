import type { Metadata } from 'next'
import { Geist_Mono, Play, Unbounded } from 'next/font/google'
import Script from 'next/script'
import React from 'react'

import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { themeInitScript } from '@/components/site/theme-toggle'

import './globals.css'
import { getSiteUrl } from '@/lib/site-url'

const play = Play({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '700'],
  variable: '--font-play',
  display: 'swap',
})

// Заголовки-«плакати» і моно-мітки (див. globals.css: display, label-mono)
const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '700'],
  variable: '--font-unbounded',
  display: 'swap',
})
const geistMono = Geist_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500'],
  variable: '--font-geist-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'ФК «Динамо» Львів — дитячо-юнацька футбольна академія',
    template: '%s — ФК «Динамо» Львів',
  },
  description:
    'Офіційний сайт ФК Динамо у Львові. Ми пропонуємо заняття професійним футболом для дітей та підлітків у Львові.',
  openGraph: { siteName: 'ФК «Динамо» Львів', locale: 'uk_UA', type: 'website' },
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="uk"
      className={`${play.variable} ${unbounded.variable} ${geistMono.variable}`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        {/* Тема до першого малювання (без «блимання»); beforeInteractive Next вставляє в <head> сам */}
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
      </head>
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
