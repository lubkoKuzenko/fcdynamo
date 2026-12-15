/**
 * Публічна адреса сайту для canonical, Open Graph, RSS, JSON-LD і кнопок «Поділитися».
 * 1. SITE_URL — задається явно (власний домен). Лише серверна змінна: на Vercel її можна зробити
 *    «Sensitive». Стара назва NEXT_PUBLIC_SERVER_URL теж підтримується;
 * 2. на Vercel без змінної — продакшн-домен проєкту, для preview-деплоїв — адреса деплою;
 * 3. локально — http://localhost:3000.
 */
export function getSiteUrl(): string {
  const explicit = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SERVER_URL)?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')
  const vercelHost =
    process.env.VERCEL_ENV === 'production'
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
      : process.env.VERCEL_URL
  if (vercelHost) return `https://${vercelHost}`
  return 'http://localhost:3000'
}
