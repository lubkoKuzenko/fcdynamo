import type { CollectionConfig } from 'payload'

import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

import { anyone, authenticated } from './access'

const paths = () => ['/partners']

/** Партнери клубу (сторінка /partners). Логотипи зі старого сайту — content/_layout. */
export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Партнер', plural: 'Партнери' },
  admin: { group: 'Клуб', useAsTitle: 'name', defaultColumns: ['name', 'url', 'order', 'isActive'] },
  defaultSort: 'order',
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: {
    afterChange: [revalidateAfterChange(paths)],
    afterDelete: [revalidateAfterDelete(paths)],
  },
  fields: [
    { name: 'name', label: 'Назва', type: 'text', required: true },
    {
      name: 'url',
      label: 'Сайт',
      type: 'text',
      required: true,
      admin: { description: 'Повна адреса з https://. Відкривається в новому вікні.' },
      validate: (value: string | null | undefined) => (value && /^https?:\/\/\S+$/.test(value) ? true : 'Вкажіть адресу, що починається з https://'),
    },
    { name: 'logo', label: 'Логотип', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'tile',
      label: 'Фон плитки',
      type: 'select',
      defaultValue: 'light',
      options: [
        { label: 'Світлий (для більшості логотипів)', value: 'light' },
        { label: 'Темний (для логотипів на чорному фоні)', value: 'dark' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'description', label: 'Короткий опис', type: 'textarea', maxLength: 200 },
    { name: 'order', label: 'Порядок', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
    { name: 'isActive', label: 'Показувати на сайті', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
}
