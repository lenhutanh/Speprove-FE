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
})
