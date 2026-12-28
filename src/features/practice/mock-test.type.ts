import {
  AttemptListItem,
  QuestionSnapshot,
} from '@/features/practice/attempt.type'
import { MockTestStatus } from '@/features/practice/mock-test.constants'
import { createMockTestSchema } from '@/features/practice/mock-test.schema'
import z from 'zod'

export type CreateMockTestRequest = z.infer<typeof createMockTestSchema>

export type SaveNoteBody = { questionId: string; note: string }

export type MockTestBands = {
  overall: number | null
  fluency: number | null
  pronunciation: number | null
  lexical: number | null
  grammar: number | null
}

export type MockTestPartResult = MockTestBands & { part: number }

export type MockTestResult = MockTestBands & {
  /** Not rounded to a half band */
  average?: number | null
  confidence: number | null
  estimated: boolean
  byPart: MockTestPartResult[]
}

export type MockTestItem = {
  order: number
  part: number
  questionId: string
  question: QuestionSnapshot
  /** What the learner typed while preparing a cue card */
  note?: string
}

export type MockTestFailure = {
  attemptId: string
  stage: string
  code: string
}

export type MockTestResponseDto = {
  id: string
  userId: string
  forecastId: string
  voiceId: string
  type: string
  status: MockTestStatus
  currentQuestionIndex: number
  totalQuestions: number
  items?: MockTestItem[]
  result?: MockTestResult
  failures: MockTestFailure[]
  startedAt: string
  finishedAt?: string
  refundedAt?: string
  /** Only for an open milestone test */
  expiresAt?: string
  attempts?: AttemptListItem[]
}

export type CurrentQuestion = {
  id: string
  part: number
  content: string
  /** Null when the voice could not be made this time */
  audioUrl: string | null
  bulletPoints?: string[]
  note?: string
}

export type CurrentQuestionResponse = {
  /** What the examiner says before the question, or at the end */
  instruction: string | null
} & (
  | { isFinished: true; question: null }
  | { isFinished: false; questionIndex: number; question: CurrentQuestion }
)
