import {
  LEVEL_TEST_NAMES,
  LEVEL_TEST_TYPE,
  MOCK_TEST_NAMES,
  MOCK_TEST_TYPE,
  type LevelTestType,
  type MockTestType,
} from '@/features/practice/mock-test.constants'
import type { MockTestResponseDto } from '@/features/practice/mock-test.type'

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

/** An open milestone test closes 24 hours after its start. */
export function isExpired({ expiresAt }: MockTestResponseDto): boolean {
  return expiresAt !== undefined && new Date(expiresAt) <= new Date()
}

export function testName(type: string | null | undefined): string {
  if (isLevelTest(type)) return LEVEL_TEST_NAMES[type]
  return isMockTestType(type) ? MOCK_TEST_NAMES[type] : 'Thi thử'
}
