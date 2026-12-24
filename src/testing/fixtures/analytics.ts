import type {
  AccountStats,
  AttemptStats,
  ContentStats,
  ContentUnit,
  LearnerOverview,
  MockTestStats,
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

export const MOCK_FORECAST_Q3_ID = '507f1f77bcf86cd799439013'
export const MOCK_FORECAST_Q2_ID = '507f1f77bcf86cd799439012'

export const mockLearnerOverview: LearnerOverview = {
  forecasts: [
    { id: MOCK_FORECAST_Q3_ID, quarter: 3, year: 2026, status: 'PUBLISHED' },
    { id: MOCK_FORECAST_Q2_ID, quarter: 2, year: 2026, status: 'ARCHIVED' },
  ],
  forecast: { id: MOCK_FORECAST_Q3_ID, quarter: 3, year: 2026 },
  previous: { id: MOCK_FORECAST_Q2_ID, quarter: 2, year: 2026 },
  levels: [
    { level: 'below_4', learners: 12 },
    { level: '4_to_4_5', learners: 38 },
    { level: '5_to_5_5', learners: 75 },
    { level: '6_to_6_5', learners: 50 },
    { level: '7_to_7_5', learners: 20 },
    { level: 'from_8', learners: 5 },
  ],
  average: { current: 5.62, previous: 5.3 },
  criteria: {
    fluency: { current: 5.8, previous: 5.6 },
    pronunciation: { current: 5.1, previous: 5.4 },
    lexical: { current: 5.7, previous: 5.7 },
    grammar: { current: null, previous: null },
  },
}

const unit = (id: string, change: Partial<ContentUnit>): ContentUnit => ({
  id,
  name: `Topic ${id}`,
  attempts: 0,
  scored: 0,
  band: null,
  weakest: null,
  ...change,
})

export const mockContentStats: ContentStats = {
  coverage: { total: 25, practiced: 18 },
  mostUsed: [
    unit('hometown', { name: 'Hometown', attempts: 320, scored: 300 }),
    unit('gone', { name: null, attempts: 80 }),
  ],
  leastUsed: [unit('museums', { name: 'Museums' })],
  lowest: [
    unit('robots', {
      name: 'Robots',
      attempts: 15,
      scored: 15,
      band: 4.25,
      weakest: { criterion: 'lexical', band: 3.9 },
    }),
  ],
  average: 5.62,
}

const mockTest = (
  type: MockTestStats['type'],
  change: Partial<MockTestStats> = {},
): MockTestStats => ({
  type,
  tests: 0,
  completed: 0,
  abandoned: 0,
  failed: 0,
  averageBand: null,
  ...change,
})

export const mockMockTestStats: MockTestStats[] = [
  mockTest('mock_p1'),
  mockTest('mock_p2', { tests: 4, completed: 1, abandoned: 1 }),
  mockTest('mock_p3'),
  mockTest('full_test', {
    tests: 31,
    completed: 15,
    abandoned: 4,
    failed: 1,
    averageBand: 5.4,
  }),
]
