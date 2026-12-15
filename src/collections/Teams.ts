import type { CollectionConfig } from 'payload'

import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

import { anyone, authenticated } from './access'

const paths = () => ['/coaches']

/** Команди за роком народження (план 005). */
export const Teams: CollectionConfig = {
  slug: 'teams',
  labels: { singular: 'Команда', plural: 'Команди' },
  admin: { group: 'Клуб', useAsTitle: 'name', defaultColumns: ['name', 'birthYear', 'location', 'isActive'] },
  defaultSort: '-birthYear',
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: {
    afterChange: [revalidateAfterChange(paths)],
    afterDelete: [revalidateAfterDelete(paths)],
  },
  fields: [
    { name: 'name', label: 'Назва', type: 'text', required: true, admin: { description: 'Напр. «Динамо Янева 2018»' } },
    {
      type: 'row',
      fields: [
        { name: 'birthYear', label: 'Рік народження', type: 'number', required: true, min: 2000, max: 2100 },
        { name: 'ageGroup', label: 'Вікова група', type: 'text', admin: { description: 'Напр. U-17' } },
      ],
    },
    { name: 'location', label: 'Локація', type: 'relationship', relationTo: 'locations' },
    {
      name: 'coaches',
      label: 'Тренери',
      type: 'relationship',
      relationTo: 'people',
      hasMany: true,
      filterOptions: { 'coaching.isCoach': { equals: true } },
    },
    { name: 'competitions', label: 'Змагання', type: 'text' },
    { name: 'isActive', label: 'Активна', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
}
