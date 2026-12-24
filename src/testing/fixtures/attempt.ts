import type {
  AttemptDetail,
  AttemptListItem,
  AttemptSummary,
} from '@/features/practice/attempt.type'

export const buildSummary = (
  overall: number,
  fields: Partial<AttemptSummary> = {},
): AttemptSummary => ({
  overall,
  fluency: overall,
  lexical: overall,
  grammar: overall,
  pronunciation: overall,
  confidence: 1,
  estimated: false,
  ...fields,
})

export const buildAnswer = (
  id: string,
  fields: Partial<AttemptListItem> = {},
): AttemptListItem => ({
  id,
  questionId: 'q-1',
  audioFileId: 'file-1',
  part: 1,
  order: 0,
  status: 'DONE',
  isPublic: false,
  question: {
    content: 'Do you enjoy cooking?',
    part: 1,
    bulletPoints: [],
  },
  summary: buildSummary(5.5),
  createdAt: '2026-12-20T03:20:00.000Z',
  updatedAt: '2026-12-20T03:20:00.000Z',
  ...fields,
})

/** "City life is very noise and it make them tired." with one mark for each criterion */
export const mockAnswerDetail: AttemptDetail = {
  ...buildAnswer('answer-2', { createdAt: '2026-12-21T03:20:00.000Z' }),
  audioUrl: 'https://cdn.test/answer.mp3',
  transcript: 'City life is very noise and it make them tired.',
  summary: buildSummary(5.5, { grammar: 5 }),
  wordAssessments: 'City life is very noise and it make them tired'
    .split(' ')
    .map((word, wordIndex) => ({
      wordIndex,
      word,
      accuracyScore: word === 'tired' ? 48 : 95,
      errorType: 'None',
      startTime: wordIndex * 0.5,
      endTime: wordIndex * 0.5 + 0.4,
      punctuationAfter: word === 'tired' ? '.' : undefined,
      expectedIpa: word === 'tired' ? 'ˈtaɪərd' : undefined,
      spokenIpa: word === 'tired' ? 'ˈtaɪrɪd' : undefined,
    })),
  fluencyMetrics: {
    pauses: [
      { startTime: 2.9, endTime: 4.1, duration: 1.2, afterWordIndex: 5 },
    ],
  },
  evaluation: {
    fluency: {
      strengths: ['Bạn chỉ dừng lâu một lần.'],
      limitations: ['Dừng 1.2 giây sau "and".'],
    },
    grammar: {
      strengths: ['Câu đơn dùng đúng.'],
      limitations: ['Chú ý động từ ở ngôi thứ ba.'],
      issues: [
        {
          startWordIndex: 6,
          endWordIndex: 7,
          correction: 'it makes',
          reason: 'Chủ ngữ là "it" nên động từ thêm "s".',
          severity: 'major',
        },
      ],
    },
  },
}
