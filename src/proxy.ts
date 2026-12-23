import route from '@/routes'
import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { storageKeys } from './constants'
import { routing } from './i18n/routing'

const publicPaths = [
  route.login,
  route.register,
  route.verifyOtp,
  route.resetPassword,
]
const privatePaths = [
  route.onboarding,
  route.learningPath,
  route.account,
  route.payment,
  route.admin,
]
const childOnlyProtectedPrefixes = [
  `${route.mockTest}/`,
  `${route.voiceRooms}/`,
]

const intlMiddleware = createMiddleware(routing)

const matchesRoute = (pathname: string, basePath: string): boolean =>
  pathname === basePath || pathname.startsWith(`${basePath}/`)

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const response = intlMiddleware(request)

  if (response.status === 307 || response.status === 308) {
    return response
  }

  const hasSession = request.cookies.has(storageKeys.ACCESS_TOKEN)

  const localePattern = `^\\/(?:${routing.locales.join('|')})(?=\\/|$)`
  const pathnameWithoutLocale =
    pathname.replace(new RegExp(localePattern), '') || '/'

  const isProtectedRoute =
    privatePaths.some((path) => matchesRoute(pathnameWithoutLocale, path)) ||
    childOnlyProtectedPrefixes.some((prefix) =>
      pathnameWithoutLocale.startsWith(prefix),
    )
  const isAuthRoute = publicPaths.some((path) =>
    matchesRoute(pathnameWithoutLocale, path),
  )

  const locale =
    request.cookies.get('NEXT_LOCALE')?.value || routing.defaultLocale

  if (isProtectedRoute && !hasSession) {
    const prefix =
      routing.localePrefix === 'as-needed' && locale === routing.defaultLocale
        ? ''
        : `/${locale}`
    const url = new URL(`${prefix}${route.login}`, request.url)
    url.searchParams.set(
      'returnUrl',
      `${pathnameWithoutLocale}${request.nextUrl.search}`,
    )
    return NextResponse.redirect(url)
  }

  if (isAuthRoute && hasSession) {
    const prefix =
      routing.localePrefix === 'as-needed' && locale === routing.defaultLocale
        ? ''
        : `/${locale}`
    const url = new URL(`${prefix}${route.home}`, request.url)
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  matcher: [
    '/((?!api|trpc|_next|_vercel|robots\\.txt|sitemap\\.xml|opengraph-image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?|ttf|otf|webmanifest)).*)',
    '/',
  ],
}

export default proxy
