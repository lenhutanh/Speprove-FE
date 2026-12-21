import { describe, expect, it } from 'vitest'
import { creditPackageSchema } from './credit-package.schema'

const parse = (value: unknown) => creditPackageSchema.safeParse(value)
const message = (value: unknown) =>
  parse(value).error?.issues.map((issue) => issue.message)

describe('creditPackageSchema', () => {
  it.each([
    { amount: 10000, bonusPercent: 0 },
    { amount: 30000, bonusPercent: 10 },
    { amount: 10_000_000, bonusPercent: 100 },
    { amount: 1000, bonusPercent: 0 },
  ])('accepts %o', (value) => {
    expect(parse(value).success).toBe(true)
  })

  it('refuses a price below the minimum or above the maximum', () => {
    expect(message({ amount: 900, bonusPercent: 0 })).toEqual([
      'Giá tối thiểu là 1.000đ',
    ])
    expect(message({ amount: 10_000_100, bonusPercent: 0 })).toEqual([
      'Giá tối đa là 10.000.000đ',
    ])
  })

  it('refuses a price that is not a whole number or not a multiple of 100', () => {
    expect(message({ amount: 5000.5, bonusPercent: 0 })).toContain(
      'Giá phải là số nguyên',
    )
    expect(message({ amount: 5050, bonusPercent: 0 })).toEqual([
      'Giá phải chia hết cho 100',
    ])
  })

  it('refuses a bonus that is negative, above 100 or not a whole number', () => {
    expect(message({ amount: 10000, bonusPercent: -1 })).toEqual([
      '% tặng thêm không được âm',
    ])
    expect(message({ amount: 10000, bonusPercent: 101 })).toEqual([
      '% tặng thêm tối đa là 100',
    ])
    expect(message({ amount: 10000, bonusPercent: 12.5 })).toEqual([
      '% tặng thêm phải là số nguyên',
    ])
  })

  it('asks for both fields', () => {
    expect(message({})).toEqual([
      'Vui lòng nhập giá',
      'Vui lòng nhập % tặng thêm',
    ])
  })
})
