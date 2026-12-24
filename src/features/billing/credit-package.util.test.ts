import { mockAdminPackages } from '@/testing/fixtures/billing'
import { describe, expect, it } from 'vitest'
import { computePoints, isLastActive } from './credit-package.util'

const [draft, active, paused] = mockAdminPackages

describe('isLastActive', () => {
  it('is true for the only ACTIVE package', () => {
    expect(isLastActive([draft, active, paused], active.id)).toBe(true)
  })

  it('is false when another package is ACTIVE too', () => {
    const second = { ...paused, id: 'pkg-x', status: 'ACTIVE' as const }
    expect(isLastActive([active, second], active.id)).toBe(false)
  })

  it('is false for a package that is not ACTIVE', () => {
    expect(isLastActive([draft, active, paused], paused.id)).toBe(false)
  })

  it('is false when no package is ACTIVE', () => {
    expect(isLastActive([draft, paused], draft.id)).toBe(false)
  })
})

describe('computePoints', () => {
  it.each([
    [10000, 0, 100],
    [50000, 15, 575],
    [100, 50, 1],
  ])('gives for %i đồng and %i%% more: %i', (amount, bonus, points) => {
    expect(computePoints(amount, bonus)).toBe(points)
  })
})
