import { describe, expect, it } from 'vitest'
import {
  bandChange,
  formatInUnit,
  formatShare,
  moneyUnitOf,
  percentChange,
  pointChange,
} from './analytics.util'

describe('change', () => {
  it.each([
    [112, 100, 'Tăng 12%'],
    [50, 100, 'Giảm 50%'],
    [0, 5, 'Giảm 100%'],
    [1300, 100, 'Tăng 1.200%'],
  ])('[AC3] compares %i with %i: %s', (current, previous, text) => {
    expect(percentChange({ current, previous })?.text).toBe(text)
  })

  it('[AC3] has no change when there was nothing before', () => {
    expect(percentChange({ current: 5, previous: 0 })).toBeNull()
    expect(pointChange({ current: 0.4, previous: null })).toBeNull()
    expect(pointChange({ current: null, previous: 0.4 })).toBeNull()
    expect(bandChange({ current: 5.5, previous: null })).toBeNull()
  })

  it('treats a change that rounds to zero as no movement', () => {
    const same = { value: 0, text: 'Như cũ' }
    expect(percentChange({ current: 999, previous: 1000 })).toEqual(same)
    expect(bandChange({ current: 5.62, previous: 5.6 })).toEqual(same)
  })

  it('[AC3] compares shares in points', () => {
    expect(pointChange({ current: 0.42, previous: 0.45 })?.text).toBe(
      'Giảm 3 điểm',
    )
    expect(pointChange({ current: 0.2, previous: 0 })?.text).toBe(
      'Tăng 20 điểm',
    )
  })

  it('[AC13] compares bands with one decimal', () => {
    expect(bandChange({ current: 5.62, previous: 5.3 })?.text).toBe('Tăng 0.3')
    expect(bandChange({ current: 5.1, previous: 6.1 })?.text).toBe('Giảm 1.0')
  })
})

describe('formatShare', () => {
  it('[AC6] says so when there is no share', () => {
    expect(formatShare(null)).toBe('Chưa có')
    expect(formatShare(0)).toBe('0%')
    expect(formatShare(0.4167)).toBe('42%')
  })
})

describe('money in a chart', () => {
  it.each([
    [0, 'nghìn đồng'],
    [310_000, 'nghìn đồng'],
    [9_990_000, 'nghìn đồng'],
    [10_000_000, 'triệu đồng'],
    [9_999_000_000, 'triệu đồng'],
    [10_000_000_000, 'tỉ đồng'],
  ])('[AC7] a highest day of %i is counted in %s', (highest, name) => {
    expect(moneyUnitOf(highest).name).toBe(name)
  })

  it.each([
    [310_000, 310_000, '310'],
    [9_990_000, 9_990_000, '9.990'],
    [25_350_000, 25_350_000, '25,4'],
    [40_000, 25_350_000, '0,04'],
    [12_000_000_000, 12_000_000_000, '12'],
  ])(
    '[AC7] writes %i beside a highest day of %i as %s',
    (amount, highest, text) => {
      expect(formatInUnit(amount, moneyUnitOf(highest))).toBe(text)
    },
  )
})
