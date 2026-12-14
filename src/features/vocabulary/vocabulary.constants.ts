export const VOCABULARY_LEVEL = {
  BASIC: 'BASIC',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
} as const

export type VocabularyLevel =
  (typeof VOCABULARY_LEVEL)[keyof typeof VOCABULARY_LEVEL]

export const VOCABULARY_LEVEL_OPTIONS = [
  { label: 'Basic', value: VOCABULARY_LEVEL.BASIC },
  { label: 'Intermediate', value: VOCABULARY_LEVEL.INTERMEDIATE },
  { label: 'Advanced', value: VOCABULARY_LEVEL.ADVANCED },
]

export const VOCABULARY_TYPE = {
  NOUN: 'NOUN',
  VERB: 'VERB',
  ADJECTIVE: 'ADJECTIVE',
  ADVERB: 'ADVERB',
  PREPOSITION: 'PREPOSITION',
  CONJUNCTION: 'CONJUNCTION',
  PHRASAL_VERB: 'PHRASAL_VERB',
  PHRASE: 'PHRASE',
  IDIOM: 'IDIOM',
} as const

export type VocabularyType =
  (typeof VOCABULARY_TYPE)[keyof typeof VOCABULARY_TYPE]

export const VOCABULARY_DEFAULT_LIMIT = 100
