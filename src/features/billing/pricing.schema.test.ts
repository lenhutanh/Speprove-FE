import { describe, expect, it } from 'vitest'
import { PRICING_LIMITS } from './pricing.constants'
import { updatePricingSchema } from './pricing.schema'

describe('updatePricingSchema', () => {
  it.each([PRICING_LIMITS.POINTS_MIN, 25, PRICING_LIMITS.POINTS_MAX])(
    'accepts %s points',
    (points) => {
      expect(updatePricingSchema.safeParse({ points }).success).toBe(true)
    },
  )

  it.each([
    ['zero', 0],
    ['a negative number', -5],
    ['above the maximum', PRICING_LIMITS.POINTS_MAX + 1],
    ['a fraction', 1.5],
    ['not a number', Number.NaN],
  ])('rejects %s', (_name, points) => {
    expect(updatePricingSchema.safeParse({ points }).success).toBe(false)
  })

  it('rejects a string and a missing value', () => {
    expect(updatePricingSchema.safeParse({ points: '25' }).success).toBe(false)
    expect(updatePricingSchema.safeParse({}).success).toBe(false)
  })

  it('names the bounds in its messages', () => {
    const low = updatePricingSchema.safeParse({ points: 0 })
    const high = updatePricingSchema.safeParse({ points: 1001 })
    expect(low.error?.issues[0].message).toContain(
      String(PRICING_LIMITS.POINTS_MIN),
    )
    expect(high.error?.issues[0].message).toContain(
      String(PRICING_LIMITS.POINTS_MAX),
    )
  })
})
