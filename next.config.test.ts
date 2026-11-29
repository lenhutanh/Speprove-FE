import { describe, expect, it } from 'vitest'
import nextConfig from './next.config'

describe('[AC19] next.config security headers', () => {
  it('enables reactStrictMode, disables X-Powered-By, and configures security headers + CSP Report-Only', async () => {
    expect(nextConfig.reactStrictMode).toBe(true)
    expect(nextConfig.poweredByHeader).toBe(false)
    expect(typeof nextConfig.headers).toBe('function')

    const headerRules = await nextConfig.headers!()
    expect(headerRules).toHaveLength(1)
    expect(headerRules[0].source).toBe('/(.*)')

    const headerMap = new Map(
      headerRules[0].headers.map((h) => [h.key, h.value]),
    )
    expect(headerMap.get('X-Content-Type-Options')).toBe('nosniff')
    expect(headerMap.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    )
    expect(headerMap.get('X-Frame-Options')).toBe('DENY')
    expect(headerMap.get('Permissions-Policy')).toContain('microphone=(self)')
    expect(headerMap.get('Content-Security-Policy-Report-Only')).toContain(
      "frame-ancestors 'none'",
    )
  })
})
