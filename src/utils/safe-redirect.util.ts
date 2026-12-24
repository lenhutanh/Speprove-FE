import { routing } from '@/i18n/routing'
import route from '@/routes'
import { AUTH_PATHS, getStartPath, isInWorkspace } from '@/routes/workspace'
import type { UserResType } from '@/types'

const PENDING_RETURN_URL_KEY = 'speprove_pending_return_url'

const BLOCKED_PATHS = new Set<string>([...AUTH_PATHS, route.onboarding])

const LOCALES = new Set<string>(routing.locales)

function trimTrailingSlashes(path: string): string {
  let end = path.length
  while (end > 1 && path.charCodeAt(end - 1) === 47) {
    end -= 1
  }
  return end === path.length ? path : path.slice(0, end)
}

function stripLocalePrefix(pathname: string): string {
  const [, firstSegment, ...rest] = pathname.split('/')
  if (firstSegment && LOCALES.has(firstSegment)) {
    return trimTrailingSlashes(`/${rest.join('/')}`)
  }
  return trimTrailingSlashes(pathname)
}

function isUnsafeInput(value: string): boolean {
  if (value.includes('\\')) return true
  return [...value].some((char) => {
    const code = char.charCodeAt(0)
    return code < 32 || code === 127
  })
}

export function getSafeReturnPath(
  raw: string | null | undefined,
  fallback: string = route.home,
): string {
  if (typeof raw !== 'string') return fallback

  const trimmed = raw.trim()
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    isUnsafeInput(trimmed)
  ) {
    return fallback
  }

  try {
    const parsed = new URL(trimmed, 'http://localhost')
    if (parsed.origin !== 'http://localhost') return fallback

    const normalizedPath = stripLocalePrefix(parsed.pathname)
    if (BLOCKED_PATHS.has(normalizedPath)) return fallback

    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return fallback
  }
}

/** Where a person goes after signing in: the page they wanted if it is in their workspace, else their start page. */
export function getLandingPath(
  user: Pick<UserResType, 'group'>,
  returnUrl: string | null | undefined,
): string {
  const wanted = getSafeReturnPath(returnUrl)
  const pathname = stripLocalePrefix(
    new URL(wanted, 'http://localhost').pathname,
  )
  return pathname !== route.home && isInWorkspace(user, pathname)
    ? wanted
    : getStartPath(user)
}

export function storePendingReturnUrl(raw: string | null | undefined): void {
  if (typeof globalThis.window === 'undefined') return
  const safePath = getSafeReturnPath(raw, '')
  try {
    if (safePath) {
      globalThis.sessionStorage.setItem(PENDING_RETURN_URL_KEY, safePath)
    } else {
      globalThis.sessionStorage.removeItem(PENDING_RETURN_URL_KEY)
    }
  } catch {
    return
  }
}

export function consumePendingReturnUrl(fallback: string = route.home): string {
  if (typeof globalThis.window === 'undefined') return fallback
  try {
    const stored = globalThis.sessionStorage.getItem(PENDING_RETURN_URL_KEY)
    globalThis.sessionStorage.removeItem(PENDING_RETURN_URL_KEY)
    return getSafeReturnPath(stored, fallback)
  } catch {
    return fallback
  }
}
