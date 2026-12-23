import type {
  AccountStats,
  AttemptStats,
  PaymentStats,
} from '@/features/analytics/analytics.type'
import type { ForecastPeriodStatus } from '@/features/forecast/forecast.types'

export const mockPaymentStats: PaymentStats = {
  revenue: { current: 1120000, previous: 1000000 },
  days: [
    { date: '2026-12-22', amount: 1000000 },
    { date: '2026-12-23', amount: 120000 },
  ],
  overdue: 3,
}

export const mockAccountStats: AccountStats = {
  created: { current: 45, previous: 50 },
}

export const mockAttemptStats: AttemptStats = {
  learners: { current: 320, previous: 0 },
  returnRate: { current: 0.42, previous: 0.45 },
  days: [
    { date: '2026-12-22', practice: 80, mock: 20 },
    { date: '2026-12-23', practice: 0, mock: 0 },
  ],
  failed: 7,
}

export const mockForecastPeriod: ForecastPeriodStatus = {
  status: 'CURRENT',
  current: { quarter: 3, year: 2026 },
  published: { quarter: 3, year: 2026 },
}
