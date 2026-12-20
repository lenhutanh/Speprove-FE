import type { AdminVocabulary } from '@/features/vocabulary/vocabulary.type'
import { mockPart1Question } from './question-bank'

export const mockWord: AdminVocabulary = {
  id: 'w1',
  text: 'bustling',
  type: 'ADJECTIVE',
  cefr: 'C1',
  level: 'ADVANCED',
  meaning: 'nhộn nhịp',
  example: 'A bustling street.',
  status: 'ACTIVE',
  questionIds: [mockPart1Question.id],
}
export const mockUnleveledWord: AdminVocabulary = {
  ...mockWord,
  id: 'w2',
  text: 'calm',
  cefr: undefined,
  questionIds: [],
}
