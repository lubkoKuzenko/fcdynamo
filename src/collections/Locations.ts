import type { CollectionConfig } from 'payload'

import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

import { anyone, authenticated } from './access'

const paths = () => ['/coaches']

/** Локації тренувань (план 005). */
export const Locations: CollectionConfig = {
  slug: 'locations',
  labels: { singular: 'Локація', plural: 'Локації' },
  admin: { group: 'Клуб', useAsTitle: 'name', defaultColumns: ['name', 'address', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: {
    afterChange: [revalidateAfterChange(paths)],
    afterDelete: [revalidateAfterDelete(paths)],
  },
  fields: [
    { name: 'name', label: 'Назва', type: 'text', required: true, admin: { description: 'Напр. «Левандівка»' } },
    { name: 'address', label: 'Адреса', type: 'text', required: true },
    { name: 'mapUrl', label: 'Посилання на карту', type: 'text' },
    { name: 'description', label: 'Опис', type: 'textarea' },
    slugField('name'),
    { name: 'order', label: 'Порядок', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
}
