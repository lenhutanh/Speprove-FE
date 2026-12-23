import { describe, expect, it } from 'vitest'
import {
  formatBandDelta,
  formatShare,
  percentChange,
  pointChange,
} from './analytics.util'

describe('change', () => {
  it('[AC3] compares amounts in percent', () => {
    expect(percentChange({ current: 112, previous: 100 })?.text).toBe('+12%')
    expect(percentChange({ current: 50, previous: 100 })?.text).toBe('-50%')
    expect(percentChange({ current: 0, previous: 5 })?.text).toBe('-100%')
    expect(percentChange({ current: 1300, previous: 100 })?.text).toBe(
      '+1.200%',
    )
  })

  it('[AC3] has no change when there was nothing before', () => {
    expect(percentChange({ current: 5, previous: 0 })).toBeNull()
    expect(pointChange({ current: 0.4, previous: null })).toBeNull()
    expect(pointChange({ current: null, previous: 0.4 })).toBeNull()
  })

  it('treats a change that rounds to zero as no movement', () => {
    expect(percentChange({ current: 999, previous: 1000 })).toEqual({
      value: 0,
      text: '0%',
    })
  })

  it('[AC3] compares shares in points', () => {
    expect(pointChange({ current: 0.42, previous: 0.45 })?.text).toBe('-3 điểm')
    expect(pointChange({ current: 0, previous: 0.2 })?.text).toBe('-20 điểm')
  })

  it('[AC6] shows a dash without a share', () => {
    expect(formatShare(null)).toBe('-')
    expect(formatShare(0)).toBe('0%')
    expect(formatShare(0.4167)).toBe('42%')
  })

  it('[AC12] formats the band difference against the part average', () => {
    expect(formatBandDelta(4.25, 5.62)).toBe('-1.4')
    expect(formatBandDelta(6.1, 5.6)).toBe('+0.5')
    expect(formatBandDelta(5.6, 5.62)).toBeNull()
    expect(formatBandDelta(null, 5.6)).toBeNull()
  })
})
