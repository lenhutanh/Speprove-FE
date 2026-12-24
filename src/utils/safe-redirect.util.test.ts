import { routing } from '@/i18n/routing'
import route from '@/routes'
import {
  consumePendingReturnUrl,
  getLandingPath,
  getSafeReturnPath,
  storePendingReturnUrl,
} from '@/utils/safe-redirect.util'
import { beforeEach, describe, expect, it } from 'vitest'

describe('[AC17] getSafeReturnPath', () => {
  it('allows safe relative paths with query strings and hashes', () => {
    expect(getSafeReturnPath('/account?tab=profile#security')).toBe(
      '/account?tab=profile#security',
    )
    expect(getSafeReturnPath('/mock-test/session-1')).toBe(
      '/mock-test/session-1',
    )
    expect(getSafeReturnPath(route.home)).toBe(route.home)
  })

  it('rejects external URLs, protocol-relative URLs, backslashes, and schemes', () => {
    expect(getSafeReturnPath('https://evil.com/phish')).toBe(route.home)
    expect(getSafeReturnPath('http://evil.com')).toBe(route.home)
    expect(getSafeReturnPath('//evil.com/phish')).toBe(route.home)
    expect(getSafeReturnPath('/\\evil.com')).toBe(route.home)
    expect(getSafeReturnPath('javascript:alert(1)')).toBe(route.home)
    expect(getSafeReturnPath('/account\nLocation: https://evil.com')).toBe(
      route.home,
    )
  })

  it('rejects auth routes to prevent redirect loops back to login/register', () => {
    expect(getSafeReturnPath(route.login)).toBe(route.home)
    expect(getSafeReturnPath(route.register)).toBe(route.home)
    expect(
      getSafeReturnPath(
        `/${routing.defaultLocale}${route.login}?returnUrl=/account`,
      ),
    ).toBe(route.home)
    expect(
      getSafeReturnPath(`/${routing.defaultLocale}${route.login}///`),
    ).toBe(route.home)
    expect(getSafeReturnPath(route.authCallback)).toBe(route.home)
  })

  it('returns custom fallback when provided and raw is invalid or empty', () => {
    expect(getSafeReturnPath(null, route.account)).toBe(route.account)
    expect(getSafeReturnPath('', route.account)).toBe(route.account)
    expect(getSafeReturnPath('https://evil.com', route.account)).toBe(
      route.account,
    )
  })
})

describe('getLandingPath', () => {
  const learner = { group: { id: 'g1', name: 'User', permissions: [] } }
  const admin = {
    group: { id: 'g2', name: 'Admin', permissions: ['ACCOUNT:LIST'] },
  }

  it.each([null, '', '/', '/#bang-gia', '//evil.com', '/login', '/onboarding'])(
    '[AC21] without a page to return to (%s), opens the learning path or the admin pages',
    (returnUrl) => {
      expect(getLandingPath(learner, returnUrl)).toBe(route.learningPath)
      expect(getLandingPath(admin, returnUrl)).toBe(route.admin)
    },
  )

  it('opens the page the person wanted in their own workspace', () => {
    expect(getLandingPath(learner, '/account?tab=profile')).toBe(
      '/account?tab=profile',
    )
    expect(getLandingPath(admin, '/admin/payments?page=2')).toBe(
      '/admin/payments?page=2',
    )
  })

  it('opens the start page instead of a page of the other workspace', () => {
    expect(getLandingPath(learner, '/admin/payments')).toBe(route.learningPath)
    expect(getLandingPath(admin, '/forecast')).toBe(route.admin)
  })
})

describe('pending OAuth returnUrl helpers', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
  })

  it('stores and consumes valid returnUrl once', () => {
    storePendingReturnUrl('/mock-test/abc?step=2')
    expect(consumePendingReturnUrl()).toBe('/mock-test/abc?step=2')
    expect(consumePendingReturnUrl()).toBe(route.home)
  })

  it('ignores unsafe returnUrl when storing for OAuth', () => {
    storePendingReturnUrl('https://evil.com')
    expect(consumePendingReturnUrl()).toBe(route.home)
  })
})
