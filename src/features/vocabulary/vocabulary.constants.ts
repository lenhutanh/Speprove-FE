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

export const VOCABULARY_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const

export type VocabularyStatus =
  (typeof VOCABULARY_STATUS)[keyof typeof VOCABULARY_STATUS]

export const VOCABULARY_STATUS_LABEL: Record<VocabularyStatus, string> = {
  ACTIVE: 'Hoạt động',
  INACTIVE: 'Tạm dừng',
}

export const VOCABULARY_STATUS_OPTIONS = Object.values(VOCABULARY_STATUS).map(
  (value) => ({ value, label: VOCABULARY_STATUS_LABEL[value] }),
)

export const VOCABULARY_CEFR = {
  A1: 'A1',
  A2: 'A2',
  B1: 'B1',
  B2: 'B2',
  C1: 'C1',
  C2: 'C2',
} as const

export type VocabularyCefr =
  (typeof VOCABULARY_CEFR)[keyof typeof VOCABULARY_CEFR]

export const VOCABULARY_CEFR_OPTIONS = Object.values(VOCABULARY_CEFR).map(
  (value) => ({ value, label: value }),
)

export const VOCABULARY_LEVEL_RANGE: Record<VocabularyLevel, string> = {
  BASIC: 'A1–A2',
  INTERMEDIATE: 'B1–B2',
  ADVANCED: 'C1–C2',
}

export const VOCABULARY_TYPE_LABEL: Record<VocabularyType, string> = {
  NOUN: 'Danh từ',
  VERB: 'Động từ',
  ADJECTIVE: 'Tính từ',
  ADVERB: 'Trạng từ',
  PREPOSITION: 'Giới từ',
  CONJUNCTION: 'Liên từ',
  PHRASAL_VERB: 'Cụm động từ',
  PHRASE: 'Cụm từ',
  IDIOM: 'Thành ngữ',
}

export const VOCABULARY_TYPE_OPTIONS = Object.values(VOCABULARY_TYPE).map(
  (value) => ({ value, label: VOCABULARY_TYPE_LABEL[value] }),
)

export const VOCABULARY_LIMITS = {
  TEXT_MAX: 255,
  MEANING_MAX: 500,
  EXAMPLE_MAX: 500,
  IPA_MAX: 100,
  IMPORT_MAX: 100,
  LINKS_MAX: 100,
} as const
