import {
  LEVEL_TEST_TYPE,
  MOCK_TEST_TYPE,
  type LevelTestType,
  type MockTestType,
} from '@/features/practice/mock-test.constants'

export function isLevelTest(
  type: string | null | undefined,
): type is LevelTestType {
  return Object.values(LEVEL_TEST_TYPE).some((item) => item === type)
}

export function isMockTestType(
  type: string | null | undefined,
): type is MockTestType {
  return Object.values(MOCK_TEST_TYPE).some((item) => item === type)
}
