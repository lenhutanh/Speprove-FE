import { z } from 'zod'
import {
  VocabularyCefr,
  VocabularyLevel,
  VocabularyStatus,
  VocabularyType,
} from './vocabulary.constants'
import { getVocabularyQuerySchema } from './vocabulary.schema'

export type Vocabulary = {
  id: string
  questionId: string
  text: string
  type: VocabularyType
  ipaUs?: string
  ipaUk?: string
  meaning: string
  example: string
  level: VocabularyLevel
  cefr?: VocabularyCefr
}

export type GetVocabularyQueryType = z.infer<typeof getVocabularyQuerySchema>

export type AdminVocabulary = Omit<Vocabulary, 'questionId'> & {
  status: VocabularyStatus
  questionIds: string[]
  createdAt?: string
  updatedAt?: string
}

export type VocabularyListQuery = {
  search?: string
  questionId?: string
  type?: VocabularyType
  cefr?: VocabularyCefr
  status?: VocabularyStatus
  page?: number
  limit?: number
}

export type WordPayload = {
  text: string
  type: VocabularyType
  cefr: VocabularyCefr
  meaningVi: string
  example: string
  ipaUs?: string
  ipaUk?: string
}

export type CreateWordPayload = WordPayload & { questionIds?: string[] }

export type UpdateWordPayload = Partial<WordPayload>

export type LinkWordsPayload = {
  vocabularyIds: string[]
  questionIds: string[]
}

export type ImportWordsPayload = {
  questionId?: string
  words: WordPayload[]
}

export type LinkWordsReport = { linked: number; skipped: number }

export type ImportWordsReport = LinkWordsReport & { created: number }

export type VocabularyCount = { questionId: string; count: number }

export type WordQuestionsQuery = {
  search?: string
  part?: number
  status?: string
  page?: number
  limit?: number
}
