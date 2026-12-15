import type { GlobalConfig } from 'payload'

import { authenticated } from '@/collections/access'
import { revalidateGlobal } from '@/hooks/revalidate'

export const FOOTER_DEFAULTS = {
  copyright: 'ДЮФА «Динамо» Львів, 2012–{year}. Всі права захищено.',
  facebookUrl: 'https://www.facebook.com/fc.dynamo.lviv',
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Футер',
  admin: { group: 'Сайт' },
  access: { read: () => true, update: authenticated },
  hooks: { afterChange: [revalidateGlobal()] },
  fields: [
    {
      name: 'copyright',
      label: 'Копірайт',
      type: 'text',
      defaultValue: FOOTER_DEFAULTS.copyright,
      admin: { description: '{year} замінюється на поточний рік.' },
    },
    { name: 'facebookUrl', label: 'Facebook', type: 'text', defaultValue: FOOTER_DEFAULTS.facebookUrl },
  ],
}
