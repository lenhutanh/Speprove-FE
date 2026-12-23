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
  below_4: '< 4.0',
  '4_to_4_5': '4.0 – 4.5',
  '5_to_5_5': '5.0 – 5.5',
  '6_to_6_5': '6.0 – 6.5',
  '7_to_7_5': '7.0 – 7.5',
  from_8: 'Từ 8.0',
}

export const CRITERION_NAME: Record<Criterion, string> = {
  fluency: 'Trôi chảy',
  pronunciation: 'Phát âm',
  lexical: 'Từ vựng',
  grammar: 'Ngữ pháp',
}

export const CRITERION_LABEL: [Criterion, string][] = [
  ['fluency', CRITERION_NAME.fluency],
  ['pronunciation', CRITERION_NAME.pronunciation],
  ['lexical', CRITERION_NAME.lexical],
  ['grammar', CRITERION_NAME.grammar],
]

export const MOCK_TEST_LABEL: Record<MockTestType, string> = {
  mock_p1: 'Part 1',
  mock_p2: 'Part 2',
  mock_p3: 'Part 3',
  full_test: 'Full Test',
}
