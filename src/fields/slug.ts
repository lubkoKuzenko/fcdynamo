import type { Field } from 'payload'

import { slugify } from '@/lib/translit'

/** Поле slug: генерується з іншого поля транслітерацією, можна редагувати вручну. */
export const slugField = (from: string, overrides: Partial<Field> = {}): Field =>
  ({
    name: 'slug',
    label: 'Slug (адреса)',
    type: 'text',
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Генерується автоматично з назви. Лише латиниця, цифри й дефіси.',
    },
    hooks: {
      beforeValidate: [
        ({ value, data, originalDoc }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value)
          const source = data?.[from] ?? originalDoc?.[from]
          return typeof source === 'string' ? slugify(source) : value
        },
      ],
    },
    ...overrides,
  }) as Field
