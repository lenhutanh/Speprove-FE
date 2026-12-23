import type { StatsDays } from '@/features/analytics/analytics.constants'

export type StatsQuery = { days: StatsDays }

export type Compared = { current: number; previous: number }

export type ComparedShare = { current: number | null; previous: number | null }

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
