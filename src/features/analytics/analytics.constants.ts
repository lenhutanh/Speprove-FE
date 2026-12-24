import type { PartKind } from '@/constants'
import type {
  Criterion,
  LearnerLevel,
} from '@/features/analytics/analytics.type'
import type { MockTestType } from '@/features/practice/mock-test.constants'

export const STATS_DAYS = [7, 30, 90] as const

export type StatsDays = (typeof STATS_DAYS)[number]

export const DEFAULT_STATS_DAYS: StatsDays = 30

export const STATS_KEEP_MS = 10 * 60 * 1000

export const MIN_SCORED = 10

export const MAX_BAND = 9

export const UNIT_LABEL: Record<PartKind, string> = {
  1: 'Chủ đề',
  2: 'Cue card',
  3: 'Cue card',
}

export const LEVEL_LABEL: Record<LearnerLevel, string> = {
  below_4: 'Dưới 4',
  '4_to_4_5': '4 – 4.5',
  '5_to_5_5': '5 – 5.5',
  '6_to_6_5': '6 – 6.5',
  '7_to_7_5': '7 – 7.5',
  from_8: 'Từ 8',
}

/** A band inside each level, which gives the bar its colour */
export const LEVEL_BAND: Record<LearnerLevel, number> = {
  below_4: 3,
  '4_to_4_5': 4,
  '5_to_5_5': 5,
  '6_to_6_5': 6,
  '7_to_7_5': 7,
  from_8: 8,
}

export const CRITERION_NAME: Record<Criterion, string> = {
  fluency: 'Trôi chảy',
  lexical: 'Từ vựng',
  grammar: 'Ngữ pháp',
  pronunciation: 'Phát âm',
}

export const CRITERIA = Object.keys(CRITERION_NAME) as Criterion[]

export const MOCK_TEST_LABEL: Record<MockTestType, string> = {
  mock_p1: 'Part 1',
  mock_p2: 'Part 2',
  mock_p3: 'Part 3',
  full_test: 'Cả bài thi',
}

export const CONTENT_ORDER = {
  LOWEST: 'lowest',
  MOST_USED: 'mostUsed',
  LEAST_USED: 'leastUsed',
} as const

export type ContentOrder = (typeof CONTENT_ORDER)[keyof typeof CONTENT_ORDER]

export const CONTENT_ORDER_OPTIONS = [
  { value: CONTENT_ORDER.LOWEST, label: 'Điểm thấp nhất trước' },
  { value: CONTENT_ORDER.MOST_USED, label: 'Luyện nhiều nhất trước' },
  { value: CONTENT_ORDER.LEAST_USED, label: 'Luyện ít nhất trước' },
] as const
