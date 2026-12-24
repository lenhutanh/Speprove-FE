import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAnalyticsParams } from './use-analytics-params'

let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()

vi.mock('@/hooks', () => ({
  useQueryParams: () => ({ paramsObj: urlParams, setQueryParams }),
}))

const params = () => renderHook(() => useAnalyticsParams()).result.current

describe('useAnalyticsParams', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    urlParams = {}
  })

  it('[AC1] reads the period from the address', () => {
    urlParams = { days: '90' }

    expect(params().days).toBe(90)
  })

  it.each(['', '8', '365', '30.0', 'week'])(
    '[AC1] falls back to 30 days for "%s"',
    (days) => {
      urlParams = { days }

      expect(params().days).toBe(30)
    },
  )

  it('[AC1] keeps the period in the address, without the default one', () => {
    params().setDays(7)
    params().setDays(30)

    expect(setQueryParams.mock.calls).toEqual([
      [{ days: 7 }, { replace: true }],
      [{ days: null }, { replace: true }],
    ])
  })

  it('[AC9] reads the forecast and the part, and ignores invalid values', () => {
    const validId = '507f1f77bcf86cd799439012'
    urlParams = { forecast: validId, part: '3' }
    expect(params()).toMatchObject({ forecastId: validId, part: 3 })

    urlParams = { forecast: 'bad-id', part: '4' }
    expect(params()).toMatchObject({ forecastId: undefined, part: 1 })
  })

  it('[AC9] keeps the forecast and the part in the address, without the defaults', () => {
    const validId = '507f1f77bcf86cd799439012'
    params().setForecastId(validId)
    params().setForecastId(null)
    params().setPart(2)
    params().setPart(1)

    expect(setQueryParams.mock.calls.map(([change]) => change)).toEqual([
      { forecast: validId },
      { forecast: null },
      { part: 2 },
      { part: null },
    ])
  })

  it('[AC11] reads the order of the content and keeps it in the address', () => {
    expect(params().order).toBe('lowest')
    urlParams = { order: 'mostUsed' }
    expect(params().order).toBe('mostUsed')
    urlParams = { order: 'random' }
    expect(params().order).toBe('lowest')

    params().setOrder('leastUsed')
    params().setOrder('lowest')
    expect(setQueryParams.mock.calls.map(([change]) => change)).toEqual([
      { order: 'leastUsed' },
      { order: null },
    ])
  })
})
