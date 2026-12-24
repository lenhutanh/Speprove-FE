import { describe, expect, it } from 'vitest'
import { PRICING_TYPE } from './pricing.constants'
import type { PricingRule } from './pricing.type'
import { findPoints, nameRule, sortRules } from './pricing.util'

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

describe('sortRules', () => {
  it('puts practice first and the whole test last', () => {
    expect(sortRules([...rules].reverse()).map(({ id }) => id)).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
      'f',
    ])
  })
})

describe('nameRule', () => {
  it('names a part and the whole test', () => {
    expect(nameRule({ type: 'PRACTICE', part: 2 })).toBe('Luyện tập Part 2')
    expect(nameRule({ type: 'MOCK', part: null })).toBe('Thi thử cả bài')
  })
})
