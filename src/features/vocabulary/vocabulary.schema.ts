import { OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE } from '@/constants'
import { z } from 'zod'
import { VOCABULARY_LEVEL } from './vocabulary.constants'

export const getVocabularyQuerySchema = z.object({
  questionId: z.string().regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE),
  level: z.enum(Object.values(VOCABULARY_LEVEL)).optional(),
  limit: z.number().int().min(1).max(100).optional(),
})
