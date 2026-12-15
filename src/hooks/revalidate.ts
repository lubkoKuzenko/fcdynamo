import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Скидає кеш Next.js для сторінок після змін в адмінці.
 * Поза рантаймом Next (CLI: міграції, імпорт) revalidatePath недоступний — тоді тихо пропускаємо.
 */
async function revalidate(paths: string[], type?: 'layout' | 'page') {
  try {
    const { revalidatePath } = await import('next/cache')
    for (const path of new Set(paths)) revalidatePath(path, type)
  } catch {
    // не в рантаймі Next.js
  }
}

type PathsFor<T> = (doc: T) => string[]

export const revalidateAfterChange =
  <T extends Record<string, unknown>>(paths: PathsFor<T>): CollectionAfterChangeHook =>
  async ({ doc, previousDoc }) => {
    await revalidate([...paths(doc as T), ...(previousDoc ? paths(previousDoc as T) : [])])
    return doc
  }

export const revalidateAfterDelete =
  <T extends Record<string, unknown>>(paths: PathsFor<T>): CollectionAfterDeleteHook =>
  async ({ doc }) => {
    await revalidate(paths(doc as T))
    return doc
  }

/** Шапка й футер є на всіх сторінках, тож скидаємо весь layout. */
export const revalidateGlobal = (): GlobalAfterChangeHook => async ({ doc }) => {
  await revalidate(['/'], 'layout')
  return doc
}
