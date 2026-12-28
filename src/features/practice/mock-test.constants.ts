import { PRICING_TYPE } from '@/features/billing/pricing.constants'
import type { PricingType } from '@/features/billing/pricing.type'

export const MOCK_TEST_TYPE = {
  MOCK_PART_1: 'mock_p1',
  MOCK_PART_2: 'mock_p2',
  MOCK_PART_3: 'mock_p3',
  FULL_TEST: 'full_test',
} as const

export type MockTestType = (typeof MOCK_TEST_TYPE)[keyof typeof MOCK_TEST_TYPE]

export const MOCK_TEST_NAMES: Record<MockTestType, string> = {
  mock_p1: 'Part 1',
  mock_p2: 'Part 2',
  mock_p3: 'Part 3',
  full_test: 'Cả bài thi',
}

/** Tests of the learning path. They use the same room and are not in the test history. */
export const LEVEL_TEST_TYPE = {
  PLACEMENT: 'placement',
  MILESTONE: 'milestone',
  /** At the end of a stage */
  MINI: 'mini',
} as const

export type LevelTestType =
  (typeof LEVEL_TEST_TYPE)[keyof typeof LEVEL_TEST_TYPE]

export const LEVEL_TEST_NAMES: Record<LevelTestType, string> = {
  placement: 'Bài đo trình độ',
  milestone: 'Bài kiểm tra mốc',
  mini: 'Mini test',
}

export const LEVEL_TEST_MINUTES: Record<LevelTestType, number> = {
  placement: 7,
  milestone: 14,
  mini: 7,
}

export const MOCK_TEST_PRICING_KEY: Record<
  MockTestType,
  { type: PricingType; part: number | null }
> = {
  mock_p1: { type: PRICING_TYPE.MOCK, part: 1 },
  mock_p2: { type: PRICING_TYPE.MOCK, part: 2 },
  mock_p3: { type: PRICING_TYPE.MOCK, part: 3 },
  full_test: { type: PRICING_TYPE.MOCK, part: null },
}

export const MOCK_TEST_STATUS = {
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  PROCESSING: 'PROCESSING',
  /** Only for a test of the path: some answers are recorded again */
  RETRY: 'RETRY',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const

export type MockTestStatus =
  (typeof MOCK_TEST_STATUS)[keyof typeof MOCK_TEST_STATUS]

export const OPEN_MOCK_TEST_STATUSES: readonly MockTestStatus[] = [
  MOCK_TEST_STATUS.NOT_STARTED,
  MOCK_TEST_STATUS.IN_PROGRESS,
]

/** The statuses in which the room takes an answer. */
export const ANSWERABLE_MOCK_TEST_STATUSES: readonly MockTestStatus[] = [
  ...OPEN_MOCK_TEST_STATUSES,
  MOCK_TEST_STATUS.RETRY,
]

/** The backend refuses a longer note */
export const NOTE_MAX_LENGTH = 2000
