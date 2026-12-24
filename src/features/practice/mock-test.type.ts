import {
  AttemptListItem,
  QuestionSnapshot,
} from '@/features/practice/attempt.type'
import { MockTestStatus } from '@/features/practice/mock-test.constants'
import { createMockTestSchema } from '@/features/practice/mock-test.schema'
import z from 'zod'

export type CreateMockTestRequest = z.infer<typeof createMockTestSchema>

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
  attempts?: AttemptListItem[]
}

export type SessionState =
  | 'fetching'
  | 'examiner_speaking'
  | 'prep'
  | 'user_speaking'
  | 'transition'
  | 'examiner_closing'
  | 'submitting'
  | 'scoring'
  | 'done'

export type CurrentQuestionResponse = {
  isFinished: boolean
  instruction: string | null
  mode: string
  questionIndex: number
  totalQuestions: number
  question: {
    id: string
    part: number
    content: string
    audioUrl: string
    bulletPoints?: string[]
  } | null
}
