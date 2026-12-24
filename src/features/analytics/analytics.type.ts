import type { PartKind } from '@/constants'
import type { StatsDays } from '@/features/analytics/analytics.constants'
import type { MockTestType } from '@/features/practice/mock-test.constants'
import type { ForecastStatus } from '@/types'

export type StatsQuery = { days: StatsDays }

export type ForecastStatsQuery = { forecastId?: string }

export type ContentStatsQuery = ForecastStatsQuery & { part: PartKind }

export type Compared = { current: number; previous: number }

export type ComparedShare = { current: number | null; previous: number | null }

export type ComparedBand = { current: number | null; previous: number | null }

export type RevenueDay = { date: string; amount: number }

export type AnswerDay = { date: string; practice: number; mock: number }

export type PaymentStats = {
  revenue: Compared
  days: RevenueDay[]
  overdue: number
}

export type AccountStats = { created: Compared }

export type AttemptStats = {
  learners: Compared
  returnRate: ComparedShare
  days: AnswerDay[]
  failed: number
}

export type LearnerLevel =
  'below_4' | '4_to_4_5' | '5_to_5_5' | '6_to_6_5' | '7_to_7_5' | 'from_8'

export type LevelLearners = { level: LearnerLevel; learners: number }

export type Criterion = 'fluency' | 'pronunciation' | 'lexical' | 'grammar'

export type ForecastOption = {
  id: string
  quarter: number
  year: number
  status: ForecastStatus
}

export type ForecastRef = {
  id: string
  quarter: number
  year: number
}

export type LearnerOverview = {
  forecasts: ForecastOption[]
  forecast: ForecastRef | null
  previous: ForecastRef | null
  levels: LevelLearners[]
  average: ComparedBand
  criteria: Record<Criterion, ComparedBand>
}

export type WeakestCriterion = {
  criterion: Criterion
  band: number
}

export type ContentUnit = {
  id: string
  name: string | null
  attempts: number
  scored: number
  band: number | null
  weakest: WeakestCriterion | null
}

export type PartCoverage = {
  total: number
  practiced: number
}

export type ContentStats = {
  coverage: PartCoverage | null
  mostUsed: ContentUnit[]
  leastUsed: ContentUnit[]
  lowest: ContentUnit[]
  average: number | null
}

export type MockTestStats = {
  type: MockTestType
  tests: number
  completed: number
  abandoned: number
  failed: number
  averageBand: number | null
}
