import { describe, expect, it } from 'vitest'
import { checkPermission } from './use-permission'

describe('checkPermission', () => {
  const userPermissions = ['FORECAST:LIST', 'FORECAST:CREATE', 'TOPIC:LIST']

  it('returns true when no permission is required', () => {
    expect(checkPermission([], undefined)).toBe(true)
    expect(checkPermission([], [])).toBe(true)
  })

  it('checks single and multiple permissions in all mode', () => {
    expect(checkPermission(userPermissions, 'FORECAST:LIST')).toBe(true)
    expect(
      checkPermission(userPermissions, ['FORECAST:LIST', 'FORECAST:CREATE']),
    ).toBe(true)
    expect(
      checkPermission(userPermissions, ['FORECAST:LIST', 'FORECAST:DELETE']),
    ).toBe(false)
  })

  it('checks permissions in any mode', () => {
    expect(
      checkPermission(
        userPermissions,
        ['FORECAST:DELETE', 'TOPIC:LIST'],
        'any',
      ),
    ).toBe(true)
    expect(
      checkPermission(
        userPermissions,
        ['FORECAST:DELETE', 'VOICE:LIST'],
        'any',
      ),
    ).toBe(false)
  })

  it('returns false when user has no permissions', () => {
    expect(checkPermission(undefined, 'FORECAST:LIST')).toBe(false)
    expect(checkPermission([], 'FORECAST:LIST')).toBe(false)
  })
})
