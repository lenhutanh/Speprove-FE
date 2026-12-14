import { z } from 'zod'
import { VocabularyLevel, VocabularyType } from './vocabulary.constants'
import { getVocabularyQuerySchema } from './vocabulary.schema'

export type Vocabulary = {
  id: string
  questionId: string
  text: string
  type: VocabularyType
  ipa?: string
  meaning: string
  example: string
  level: VocabularyLevel
}

export type GetVocabularyQueryType = z.infer<typeof getVocabularyQuerySchema>
