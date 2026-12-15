import type { GlobalConfig } from 'payload'

import { authenticated } from '@/collections/access'
import { revalidateGlobal } from '@/hooks/revalidate'

export const DEFAULT_NAV = [
  { label: 'Новини', href: '/news' },
  { label: 'Керівництво', href: '/leadership' },
  { label: 'Тренери', href: '/coaches' },
  { label: 'Партнери', href: '/partners' },
]

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Шапка',
  admin: { group: 'Сайт' },
  access: { read: () => true, update: authenticated },
  hooks: { afterChange: [revalidateGlobal()] },
  fields: [
    {
      name: 'navItems',
      label: 'Меню',
      type: 'array',
      labels: { singular: 'Пункт', plural: 'Пункти' },
      defaultValue: DEFAULT_NAV,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', label: 'Назва', type: 'text', required: true },
            { name: 'href', label: 'Посилання', type: 'text', required: true },
          ],
        },
      ],
    },
  ],
}
