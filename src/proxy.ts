import { NextResponse, type NextRequest } from 'next/server'

const LANG_COOKIE = 'payload-lng'

/**
 * Адмінка українською за замовчуванням, незалежно від мови браузера.
 * Payload визначає мову: cookie → Accept-Language → fallback. Якщо cookie ще немає,
 * ставимо `uk`; англійську користувач може обрати в налаштуваннях акаунта.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(LANG_COOKIE)) return NextResponse.next()

  const headers = new Headers(request.headers)
  const cookie = headers.get('cookie')
  headers.set('cookie', cookie ? `${cookie}; ${LANG_COOKIE}=uk` : `${LANG_COOKIE}=uk`)

  const response = NextResponse.next({ request: { headers } })
  response.cookies.set(LANG_COOKIE, 'uk', { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  return response
}

export const config = {
  matcher: ['/admin/:path*'],
}
