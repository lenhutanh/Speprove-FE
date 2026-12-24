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

  it('redirects authenticated users away from /login to home', () => {
    const req = new NextRequest('http://localhost:3000/login', {
      headers: { cookie: `${storageKeys.ACCESS_TOKEN}=valid-cookie` },
    })
    const res = proxy(req)

    expect(res.status).toBe(307)
    expect(new URL(res.headers.get('location')!).pathname).toBe('/')
  })
})
