import {
  CONTENT_DIFFICULTY,
  CONTENT_STATUS,
  PART2_CATEGORY,
  PART_KIND,
} from '@/constants'
import type {
  QuestionType,
  ThemeOverview,
  ThemeType,
  TopicType,
} from '@/features/question-bank/question-bank.type'

export const mockTopics: TopicType[] = [
  {
    id: 'a'.repeat(24),
    name: 'Hometown',
    slug: 'hometown',
    difficulty: CONTENT_DIFFICULTY.EASY,
    status: CONTENT_STATUS.ACTIVE,
    createdAt: '2026-03-04T00:00:00.000Z',
  },
  {
    id: 'b'.repeat(24),
    name: 'Music',
    slug: 'music',
    difficulty: CONTENT_DIFFICULTY.MEDIUM,
    status: CONTENT_STATUS.INACTIVE,
    createdAt: '2026-03-05T00:00:00.000Z',
  },
]

export const mockCueCard: QuestionType = {
  id: 'c'.repeat(24),
  content: 'Describe a place you like',
  part: PART_KIND.TWO,
  status: CONTENT_STATUS.ACTIVE,
  category: PART2_CATEGORY.PLACE,
  difficulty: CONTENT_DIFFICULTY.HARD,
  bulletPoints: ['where it is', 'why you like it'],
  createdAt: '2026-03-06T00:00:00.000Z',
}

export const mockPart1Question: QuestionType = {
  id: 'd'.repeat(24),
  content: 'Where is your hometown?',
  part: PART_KIND.ONE,
  status: CONTENT_STATUS.ACTIVE,
  topicId: mockTopics[0].id,
  topicName: 'Hometown',
  createdAt: '2026-03-07T00:00:00.000Z',
}

export const mockPart3Question: QuestionType = {
  id: 'e'.repeat(24),
  content: 'Why do people like travelling?',
  part: PART_KIND.THREE,
  status: CONTENT_STATUS.INACTIVE,
  parentId: mockCueCard.id,
  parentContent: mockCueCard.content,
  createdAt: '2026-03-08T00:00:00.000Z',
}

export const mockQuestions: QuestionType[] = [
  mockPart1Question,
  mockCueCard,
  mockPart3Question,
]

const counts = (easy: number, medium = 0, hard = 0) => ({
  EASY: easy,
  MEDIUM: medium,
  HARD: hard,
})

export const mockThemes: ThemeType[] = [
  {
    id: '1'.repeat(24),
    name: 'Du lịch',
    slug: 'travel',
    order: 1,
    status: CONTENT_STATUS.ACTIVE,
    counts: { part1: counts(6, 5), cueCards: counts(2, 1), part3: counts(7) },
    isEnough: true,
  },
  {
    id: '2'.repeat(24),
    name: 'Năng lượng',
    slug: 'energy',
    order: 2,
    status: CONTENT_STATUS.ACTIVE,
    counts: { part1: counts(0), cueCards: counts(0), part3: counts(0) },
    isEnough: false,
  },
  {
    id: '3'.repeat(24),
    name: 'Pháp luật',
    slug: 'law',
    order: 3,
    status: CONTENT_STATUS.INACTIVE,
    counts: {
      part1: counts(0),
      cueCards: counts(0, 0, 2),
      part3: counts(0, 0, 9),
    },
    isEnough: false,
  },
]

export const mockThemeOverview: ThemeOverview = {
  forecastId: 'f'.repeat(24),
  themes: mockThemes,
  withoutTheme: { topics: 3, cueCards: 2 },
}
