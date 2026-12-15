import type { CollectionConfig } from 'payload'

import { slugField } from '@/fields/slug'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { normalizePhone } from '@/lib/format'
import { slugify } from '@/lib/translit'

import { anyone, authenticated } from './access'

const peoplePaths = () => ['/leadership', '/coaches']

/**
 * Люди клубу (плани 004 і 005). Одна людина може бути і керівником, і тренером.
 */
export const People: CollectionConfig = {
  slug: 'people',
  labels: { singular: 'Людина', plural: 'Люди' },
  admin: {
    group: 'Клуб',
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'leadership.position', 'coaching.title'],
    listSearchableFields: ['fullName', 'lastName'],
  },
  defaultSort: 'lastName',
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  hooks: {
    beforeChange: [
      ({ data }) => {
        data.fullName = [data.lastName, data.firstName, data.middleName].filter(Boolean).join(' ')
        return data
      },
    ],
    afterChange: [revalidateAfterChange(peoplePaths)],
    afterDelete: [revalidateAfterDelete(peoplePaths)],
  },
  fields: [
    {
      name: 'fullName',
      type: 'text',
      admin: { hidden: true },
    },
    slugField('lastName', {
      hooks: {
        beforeValidate: [
          ({ value, data, originalDoc }) => {
            if (typeof value === 'string' && value.trim()) return slugify(value)
            const d = { ...originalDoc, ...data }
            return slugify([d.lastName, d.firstName].filter(Boolean).join(' '))
          },
        ],
      },
    }),
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Основне',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'lastName', label: 'Прізвище', type: 'text', required: true },
                { name: 'firstName', label: 'Ім’я', type: 'text', required: true },
                { name: 'middleName', label: 'По батькові', type: 'text' },
              ],
            },
            {
              name: 'photo',
              label: 'Фото (портрет 2:3)',
              type: 'upload',
              relationTo: 'media',
            },
            { name: 'bio', label: 'Біографія', type: 'richText' },
            {
              name: 'socials',
              label: 'Соцмережі',
              type: 'array',
              labels: { singular: 'Посилання', plural: 'Посилання' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      label: 'Мережа',
                      type: 'select',
                      required: true,
                      options: [
                        { label: 'Facebook', value: 'facebook' },
                        { label: 'Instagram', value: 'instagram' },
                        { label: 'YouTube', value: 'youtube' },
                        { label: 'Telegram', value: 'telegram' },
                        { label: 'TikTok', value: 'tiktok' },
                      ],
                    },
                    { name: 'url', label: 'URL', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Керівництво',
          fields: [
            {
              name: 'leadership',
              type: 'group',
              label: false,
              fields: [
                { name: 'isLeader', label: 'Показувати на сторінці «Керівництво»', type: 'checkbox' },
                { name: 'position', label: 'Посада', type: 'text' },
                { name: 'order', label: 'Порядок', type: 'number', defaultValue: 100 },
              ],
            },
          ],
        },
        {
          label: 'Тренер',
          fields: [
            {
              name: 'coaching',
              type: 'group',
              label: false,
              fields: [
                { name: 'isCoach', label: 'Показувати на сторінці «Тренери»', type: 'checkbox' },
                { name: 'title', label: 'Посада', type: 'text', defaultValue: 'Тренер' },
                {
                  name: 'phone',
                  label: 'Телефон (публічний)',
                  type: 'text',
                  admin: { description: 'Особистий номер тренера, показується на сайті. Формат: 063 488 99 42.' },
                  validate: (value: string | null | undefined, { siblingData }: { siblingData: { isCoach?: boolean } }) => {
                    if (!value) return siblingData?.isCoach ? 'Для тренера телефон обов’язковий' : true
                    return normalizePhone(value) ? true : 'Невірний номер. Приклад: 063 488 99 42'
                  },
                  hooks: { beforeChange: [({ value }) => normalizePhone(value) ?? value] },
                },
                {
                  name: 'license',
                  label: 'Ліцензія',
                  type: 'select',
                  options: ['UEFA C', 'UEFA B', 'UEFA A', 'UEFA PRO'].map((v) => ({ label: v, value: v.replace(' ', '-').toLowerCase() })),
                },
                { name: 'order', label: 'Порядок', type: 'number', defaultValue: 100 },
              ],
            },
            {
              name: 'teams',
              label: 'Команди',
              type: 'join',
              collection: 'teams',
              on: 'coaches',
              admin: { description: 'Команди редагуються в розділі «Команди».' },
            },
          ],
        },
      ],
    },
  ],
}
