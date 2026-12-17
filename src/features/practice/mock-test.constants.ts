export const MOCK_TEST_TYPE = {
  MOCK_PART_1: 'mock_p1',
  MOCK_PART_2: 'mock_p2',
  MOCK_PART_3: 'mock_p3',
  FULL_TEST: 'full_test',
} as const

export type MockTestType = (typeof MOCK_TEST_TYPE)[keyof typeof MOCK_TEST_TYPE]

export const MOCK_TEST_PRICING: Record<MockTestType, number> = {
  mock_p1: 40,
  mock_p2: 20,
  mock_p3: 50,
  full_test: 100,
}

export const MOCK_TEST_STATUS = {
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const

export type MockTestStatus =
  (typeof MOCK_TEST_STATUS)[keyof typeof MOCK_TEST_STATUS]
