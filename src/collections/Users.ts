import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Користувач', plural: 'Користувачі' },
  admin: {
    useAsTitle: 'email',
    group: 'Адміністрування',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      label: 'Ім’я',
      type: 'text',
    },
  ],
}
