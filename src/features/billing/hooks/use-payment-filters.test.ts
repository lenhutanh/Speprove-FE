import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { usePaymentFilters } from './use-payment-filters'

let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()

vi.mock('@/hooks', () => ({
  useQueryParams: () => ({ paramsObj: urlParams, setQueryParams }),
}))

const filters = () => renderHook(() => usePaymentFilters()).result.current

describe('usePaymentFilters', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    urlParams = {}
  })

  it('turns a day into its start and its end in the time zone of the browser', () => {
    urlParams = { from: '2026-12-01', to: '2026-12-01' }

    const { query, isRangeInvalid } = filters()

    expect(query.from).toBe(new Date(2026, 11, 1, 0, 0, 0, 0).toISOString())
    expect(query.to).toBe(new Date(2026, 11, 1, 23, 59, 59, 999).toISOString())
    expect(isRangeInvalid).toBe(false)
  })

  it('ignores values that the address should not hold', () => {
    urlParams = {
      from: 'yesterday',
      to: '2026-13-45',
      status: 'paid',
      page: '0',
    }

    const { query, hasFilter, fromDay, toDay } = filters()

    expect(query).toEqual({ limit: 12 })
    expect(hasFilter).toBe(false)
    expect([fromDay, toDay]).toEqual(['', ''])
  })

  it('says when the range is in the wrong order', () => {
    urlParams = { from: '2026-12-02', to: '2026-12-01' }
    expect(filters().isRangeInvalid).toBe(true)
  })

  it('keeps the status and the page out of the counts', () => {
    urlParams = { search: ' an ', status: 'expired', page: '3' }

    const { query, summaryQuery } = filters()

    expect(query).toMatchObject({ search: 'an', status: 'expired', page: 3 })
    expect(summaryQuery).toEqual({ search: 'an' })
  })

  it('removes a filter that is cleared', () => {
    filters().setFilter('from', '')
    expect(setQueryParams).toHaveBeenCalledWith(
      { from: null },
      { replace: true },
    )
  })
})
