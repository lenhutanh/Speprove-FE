import { MOCK_TEST_TYPE } from '@/features/practice/mock-test.constants'
import z from 'zod'

export const createMockTestSchema = z.object({
  voiceId: z.string().optional(),
  type: z.nativeEnum(MOCK_TEST_TYPE),
})
