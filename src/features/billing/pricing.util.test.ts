import { describe, expect, it } from 'vitest'
import { PRICING_TYPE } from './pricing.constants'
import type { PricingRule } from './pricing.type'
import { findPoints, pricingPartLabel, rulesOfType } from './pricing.util'

const rules: PricingRule[] = [
  { id: 'a', type: 'PRACTICE', part: 1, points: 5 },
  { id: 'b', type: 'PRACTICE', part: 2, points: 20 },
  { id: 'c', type: 'MOCK', part: 1, points: 40 },
  { id: 'd', type: 'MOCK', part: 2, points: 20 },
  { id: 'e', type: 'MOCK', part: 3, points: 50 },
  { id: 'f', type: 'MOCK', part: null, points: 100 },
]

describe('findPoints', () => {
  it('finds the points of a part', () => {
    expect(findPoints(rules, PRICING_TYPE.PRACTICE, 2)).toBe(20)
    expect(findPoints(rules, PRICING_TYPE.MOCK, 1)).toBe(40)
  })

  it('finds the whole-test rule with a null part', () => {
    expect(findPoints(rules, PRICING_TYPE.MOCK, null)).toBe(100)
  })

  it('does not mix the type', () => {
    expect(findPoints(rules, PRICING_TYPE.PRACTICE, null)).toBeUndefined()
  })

  it('gives undefined for a missing rule and for a list that is not loaded', () => {
    expect(findPoints(rules, PRICING_TYPE.PRACTICE, 3)).toBeUndefined()
    expect(findPoints(undefined, PRICING_TYPE.PRACTICE, 1)).toBeUndefined()
  })
})

describe('rulesOfType', () => {
  it('keeps the order of the list for one type', () => {
    expect(
      rulesOfType(rules, PRICING_TYPE.MOCK).map((rule) => rule.id),
    ).toEqual(['c', 'd', 'e', 'f'])
  })

  it('gives an empty list when nothing is loaded', () => {
    expect(rulesOfType(undefined, PRICING_TYPE.MOCK)).toEqual([])
  })
})

describe('pricingPartLabel', () => {
  it('labels a part and the whole test', () => {
    expect(pricingPartLabel(2)).toBe('Part 2')
    expect(pricingPartLabel(null)).toBe('Cả bài')
  })
})
