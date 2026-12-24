import { storageKeys } from '@/constants'
import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { proxy } from './proxy'

describe('[AC18] proxy D5 route guards', () => {
  it.each([
    '/onboarding',
    '/learning-path',
    '/account',
    '/account?tab=profile',
    '/payment',
    '/mock-test/session-123',
    '/voice-rooms/room-456',
    '/voice-rooms/new',
  ])(
    'redirects unauthenticated requests to %s to /login with returnUrl',
    (path) => {
      const req = new NextRequest(`http://localhost:3000${path}`)
      const res = proxy(req)

      expect(res.status).toBe(307)
      const location = res.headers.get('location')
      expect(location).toBeTruthy()
      const redirectUrl = new URL(location!)
      expect(redirectUrl.pathname).toBe('/login')
      expect(redirectUrl.searchParams.get('returnUrl')).toBe(path)
    },
  )

  it.each(['/mock-test', '/voice-rooms', '/forecast/sample/practice/q1'])(
    'allows unauthenticated requests to public route %s',
    (path) => {
      const req = new NextRequest(`http://localhost:3000${path}`)
      const res = proxy(req)

      expect(res.status).toBe(200)
    },
  )

  it('allows authenticated requests to protected routes', () => {
    const req = new NextRequest('http://localhost:3000/mock-test/session-123', {
      headers: { cookie: `${storageKeys.ACCESS_TOKEN}=valid-cookie` },
    })
    const res = proxy(req)

    expect(res.status).toBe(200)
  })

  it.each([
    ['/', '/learning-path'],
    ['/login', '/learning-path'],
    ['/register', '/learning-path'],
    ['/forgot-password', '/learning-path'],
    ['/login?returnUrl=%2Fforecast%3Fyear%3D2026', '/forecast?year=2026'],
    ['/login?returnUrl=https%3A%2F%2Fevil.example', '/learning-path'],
  ])('sends a signed-in person from %s to %s', (path, target) => {
    const req = new NextRequest(`http://localhost:3000${path}`, {
      headers: { cookie: `${storageKeys.ACCESS_TOKEN}=valid-cookie` },
    })
    const res = proxy(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe(`http://localhost:3000${target}`)
  })

  it('shows the landing page to a guest', () => {
    expect(proxy(new NextRequest('http://localhost:3000/')).status).toBe(200)
  })
})
