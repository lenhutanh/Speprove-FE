import { PERMISSION } from '@/constants/permission'
import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAttentionItems } from './use-attention-items'

const stats = vi.hoisted(() => ({
  permissions: [] as string[],
  overdue: 0,
  failed: 0,
  period: {} as unknown,
  refetch: vi.fn(),
}))

const answer = (enabled: boolean, data: unknown) => ({
  data: enabled ? { data } : undefined,
  isError: enabled && data === null,
  refetch: stats.refetch,
})

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (code: string) => stats.permissions.includes(code),
  }),
}))
vi.mock('@/features/analytics/analytics.query', () => ({
  usePaymentStatsQuery: (_: unknown, enabled: boolean) =>
    answer(enabled, { overdue: stats.overdue }),
  useAttemptStatsQuery: (_: unknown, enabled: boolean) =>
    answer(enabled, { failed: stats.failed }),
}))
vi.mock('@/features/forecast/forecast.queries', () => ({
  useForecastPeriodStatusQuery: (enabled: boolean) =>
    answer(enabled, stats.period),
}))

const current = { quarter: 1, year: 2027 }
const attention = () => renderHook(() => useAttentionItems()).result.current
const read = () => attention().items

describe('useAttentionItems', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    stats.permissions = [
      PERMISSION.PAYMENT.LIST,
      PERMISSION.ATTEMPT.LIST,
      PERMISSION.FORECAST.LIST,
    ]
    stats.overdue = 2
    stats.failed = 4
    stats.period = {
      status: 'OUTDATED',
      current,
      published: { quarter: 3, year: 2026 },
    }
  })

  it('names each thing that waits and links to where it is handled', () => {
    expect(read()).toMatchObject([
      {
        title: '2 giao dịch đang chờ quá lâu',
        href: '/admin/payments?status=pending',
        action: 'Kiểm tra',
      },
      { title: '4 lượt chấm bị lỗi' },
      {
        title: 'Quý 1, 2027 chưa xuất bản',
        note: 'Người học đang dùng Quý 3, 2026',
        href: '/admin/forecasts',
        action: 'Mở',
      },
    ])
  })

  it('is empty when everything is in order', () => {
    stats.overdue = 0
    stats.failed = 0
    stats.period = { status: 'CURRENT', current, published: current }

    expect(read()).toEqual([])
  })

  it('asks only about the areas the group may read', () => {
    stats.permissions = [PERMISSION.ATTEMPT.LIST]

    expect(read().map(({ id }) => id)).toEqual(['attempt'])
  })

  it('reads only what failed again', () => {
    stats.period = null

    const { items, isError, retry } = attention()
    expect(items).toHaveLength(2)
    expect(isError).toBe(true)

    retry()
    expect(stats.refetch).toHaveBeenCalledTimes(1)
  })
})
