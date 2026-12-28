import { describe, expect, it, vi } from 'vitest'
import { parseEnv } from './env'

describe('[AC14] envConfig', () => {
  it('throws when a required environment variable is missing', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() =>
      parseEnv({
        NEXT_PUBLIC_NODE_ENV: 'production',
        NEXT_PUBLIC_URL: 'https://app.example.com',
        NEXT_PUBLIC_BACKEND_API_URL: 'https://api.example.com',
      }),
    ).toThrow('Invalid environment variables')

    errorSpy.mockRestore()
  })

  it('parses valid variables and applies default timeout', () => {
    const parsed = parseEnv({
      NEXT_PUBLIC_API_ENDPOINT_URL: 'https://api.example.com',
      NEXT_PUBLIC_URL: 'https://app.example.com',
      NEXT_PUBLIC_BACKEND_API_URL: 'https://api.example.com',
    })

    expect(parsed.NEXT_PUBLIC_API_TIMEOUT_MS).toBe(15_000)
    expect(parsed.NEXT_PUBLIC_NODE_ENV).toBe('development')
  })

  it('parses optional Android APK URL when provided', () => {
    const parsed = parseEnv({
      NEXT_PUBLIC_API_ENDPOINT_URL: 'https://api.example.com',
      NEXT_PUBLIC_URL: 'https://app.example.com',
      NEXT_PUBLIC_BACKEND_API_URL: 'https://api.example.com',
      NEXT_PUBLIC_ANDROID_APK_URL: 'https://example.com/Speprove.apk',
    })

    expect(parsed.NEXT_PUBLIC_ANDROID_APK_URL).toBe(
      'https://example.com/Speprove.apk',
    )
  })
})
