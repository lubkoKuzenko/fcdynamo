import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'

import { MatchResult } from '@/blocks/MatchResult'
import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

import { authenticated, publishedOrAuthenticated } from './access'

type PostDoc = { slug?: string }
const postPaths = (doc: PostDoc) => ['/', '/news', ...(doc.slug ? [`/news/${doc.slug}`] : [])]

/** Новини (план 003). */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Новина', plural: 'Новини' },
  admin: {
    group: 'Контент',
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', 'category', '_status'],
    listSearchableFields: ['title', 'excerpt'],
  },
  defaultSort: '-publishedAt',
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: {
    drafts: { autosave: { interval: 2000 } },
    maxPerDoc: 20,
  },
  hooks: {
    afterChange: [revalidateAfterChange<PostDoc>(postPaths)],
    afterDelete: [revalidateAfterDelete<PostDoc>(postPaths)],
  },
  fields: [
    { name: 'title', label: 'Заголовок', type: 'text', required: true },
    {
      name: 'excerpt',
      label: 'Анонс',
      type: 'textarea',
      required: true,
      maxLength: 400,
      admin: { description: 'Показується в картці новини та як meta description.' },
    },
    { name: 'cover', label: 'Обкладинка', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'content',
      label: 'Текст',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [...defaultFeatures, BlocksFeature({ blocks: [MatchResult] })],
      }),
    },
    slugField('title'),
    {
      name: 'publishedAt',
      label: 'Дата публікації',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'category',
      label: 'Категорія',
      type: 'select',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Матчі', value: 'matches' },
        { label: 'Турніри', value: 'tournaments' },
        { label: 'Життя академії', value: 'academy' },
      ],
    },
    {
      name: 'author',
      label: 'Автор / підпис',
      type: 'text',
      defaultValue: 'Пресслужба ДЮФА «Динамо» (Львів)',
      admin: { position: 'sidebar' },
    },
    {
      name: 'legacy',
      label: 'Старий сайт',
      type: 'group',
      admin: { position: 'sidebar', readOnly: true },
      fields: [
        { name: 'id', label: 'ID', type: 'number' },
        { name: 'url', label: 'URL', type: 'text' },
        { name: 'views', label: 'Перегляди', type: 'number' },
      ],
    },
    {
      name: 'meta',
      label: 'SEO',
      type: 'group',
      fields: [
        { name: 'title', label: 'Meta title', type: 'text' },
        { name: 'description', label: 'Meta description', type: 'textarea' },
        { name: 'image', label: 'OG-зображення', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
}
