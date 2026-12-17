import type { CollectionConfig } from 'payload'

import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

import { anyone, authenticated } from './access'

/**
 * Медіа. Файли зберігаються в Neon Object Storage (bucket `media`, private),
 * Payload віддає їх через /api/media/file/* (див. plugins у payload.config.ts).
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Медіафайл', plural: 'Медіа' },
  admin: { group: 'Контент' },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateAfterChange()],
    afterDelete: [revalidateAfterDelete()],
  },
  fields: [
    {
      name: 'alt',
      label: 'Альтернативний текст',
      type: 'text',
      required: true,
      admin: { description: 'Опис зображення для незрячих і пошуковиків.' },
    },
  ],
  upload: {
    mimeTypes: ['image/*'],
    focalPoint: true,
    // оригінали зі старого сайту бувають до 2.8 МБ
    resizeOptions: { width: 2560, withoutEnlargement: true },
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: { format: 'webp' } },
      { name: 'card', width: 800, formatOptions: { format: 'webp' } },
      { name: 'hero', width: 1920, formatOptions: { format: 'webp' } },
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: { format: 'jpeg' } },
      { name: 'portrait', width: 600, height: 900, formatOptions: { format: 'webp' } },
      { name: 'portraitSm', width: 300, height: 450, formatOptions: { format: 'webp' } },
    ],
    adminThumbnail: 'thumbnail',
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400')
      return headers
    },
  },
}
