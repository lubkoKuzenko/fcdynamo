import { DEFAULT_NAV } from '@/globals/Header'
import { getPayloadClient } from '@/lib/payload'

import { HeaderShell } from './header-shell'

export async function SiteHeader() {
  const payload = await getPayloadClient()
  const header = await payload.findGlobal({ slug: 'header', depth: 0 })
  const nav = header?.navItems?.length ? header.navItems : DEFAULT_NAV
  return <HeaderShell nav={nav.map(({ label, href }) => ({ label, href }))} />
}
