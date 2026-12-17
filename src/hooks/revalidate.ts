import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Скидає кеш Next.js для сторінок після змін в адмінці.
 * Поза рантаймом Next (CLI: міграції, імпорт) revalidatePath недоступний — тоді тихо пропускаємо.
 */
async function revalidateSite() {
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // не в рантаймі Next.js
  }
}

export const revalidateAfterChange = (): CollectionAfterChangeHook => async ({ doc, previousDoc }) => {
  if (doc._status === 'draft' && previousDoc?._status !== 'published') return doc
  await revalidateSite()
  return doc
}

export const revalidateAfterDelete = (): CollectionAfterDeleteHook => async ({ doc }) => {
  await revalidateSite()
  return doc
}

export const revalidateGlobal = (): GlobalAfterChangeHook => async ({ doc }) => {
  await revalidateSite()
  return doc
}
