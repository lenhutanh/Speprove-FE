import type {
  AdminForecastQuestionType,
  AdminForecastTopicType,
  AdminForecastType,
} from '@/features/forecast/forecast.types'
import type { PracticeSummary } from '@/features/practice/attempt.type'
import type {
  ForecastQuestionType,
  ForecastTopicType,
  ForecastType,
} from '@/types'

const summary = { id: 'f1', slug: 'quy-3-2026', name: 'Forecast Q3 2026' }

export const buildForecast = (quarter: number, year: number): ForecastType => ({
  id: `f${quarter}-${year}`,
  name: `Forecast Q${quarter} ${year}`,
  slug: `quy-${quarter}-${year}`,
  quarter,
  year,
  status: 'PUBLISHED',
  thumbnail: null,
  description: null,
  validFrom: `${year}-01-01T00:00:00.000Z`,
  validTo: `${year}-04-30T00:00:00.000Z`,
  isActive: true,
  createdAt: `${year}-01-01T00:00:00.000Z`,
})

export const mockTopics: ForecastTopicType[] = ['Cooking', 'Weather'].map(
  (name, order) => ({
    id: `link-${name}`,
    order,
    name,
    slug: name.toLowerCase(),
    topic: { id: name, name, slug: name.toLowerCase() },
    forecast: summary,
  }),
)

export const buildQuestion = (
  content: string,
  fields: Partial<ForecastQuestionType> = {},
) =>
  ({
    id: `link-${content}`,
    questionId: content,
    part: 1,
    order: 0,
    content,
    forecast: summary,
    prev: null,
    next: null,
    ...fields,
  }) as ForecastQuestionType

export const mockTopicQuestions: Record<string, ForecastQuestionType[]> = {
  'link-Cooking': [
    buildQuestion('Do you enjoy cooking?'),
    buildQuestion('Who cooks in your home?'),
  ],
  'link-Weather': [buildQuestion('What is your favourite season?')],
}

export const mockCueCards = [
  buildQuestion('Describe a quiet place', {
    part: 2,
    category: 'PLACE',
    bulletPoints: ['Where it is'],
  }),
  buildQuestion('Describe a person you admire', {
    part: 2,
    category: 'PERSON',
    bulletPoints: ['Who it is'],
  }),
]

export const mockPart3 = [
  buildQuestion('Are cities getting noisier?', {
    part: 3,
    parentId: 'Describe a quiet place',
  }),
]

export const mockPracticeSummary: PracticeSummary = {
  total: 6,
  practiced: 2,
  units: [
    { unitId: 'Cooking', total: 2, practiced: 1 },
    { unitId: 'Weather', total: 1, practiced: 1 },
    { unitId: 'Describe a quiet place', total: 2, practiced: 0 },
    { unitId: 'Describe a person you admire', total: 1, practiced: 0 },
  ],
  questions: [
    { questionId: 'Do you enjoy cooking?', attempts: 3, best: 5.5 },
    { questionId: 'What is your favourite season?', attempts: 1, best: 6 },
  ],
}

export const mockAdminForecast: AdminForecastType = {
  ...buildForecast(1, 2027),
  content: { topics: 2, cueCards: 1, emptyTopics: 0, emptyCueCards: 0 },
}

export const mockAdminTopic: AdminForecastTopicType = {
  ...mockTopics[0],
  difficulty: 'EASY',
  questionCount: 2,
}

export const mockAdminCueCard: AdminForecastQuestionType = {
  ...mockCueCards[0],
  difficulty: 'HARD',
}
