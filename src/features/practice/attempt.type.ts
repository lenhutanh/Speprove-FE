import {
  AttemptStatus,
  StageStatus,
} from '@/features/practice/attempt.constants'
import {
  attemptQuerySchema,
  createAttemptSchema,
  getLeaderboardQuerySchema,
  getWordAudioQuerySchema,
} from '@/features/practice/attempt.schema'
import z from 'zod'

export type CreateAttemptBodyType = z.infer<typeof createAttemptSchema>

export type QuestionSnapshot = {
  content: string
  part: number
  topicId?: string
  topicName?: string
  category?: string
  bulletPoints: string[]
  parentId?: string
  parentContent?: string
}

export type AttemptSummary = {
  overall: number | null
  fluency: number | null
  pronunciation: number | null
  lexical: number | null
  grammar: number | null
  confidence: number | null
  estimated: boolean
  scoringVersion?: string
  transcriptPreview?: string
}

export type AttemptFailure = {
  stage: string
  code: string
  message?: string
  at: string
}

export type StageView = { name: string; status: StageStatus }

export type AttemptListItem = {
  id: string
  mockTestId?: string
  questionId: string
  audioFileId: string
  audioUrl?: string
  duration?: number
  part: number
  order: number
  status: AttemptStatus
  isPublic: boolean
  refundedAt?: string
  question: QuestionSnapshot
  summary?: AttemptSummary
  failure?: AttemptFailure
  createdAt: string
  updatedAt: string
}

export type AttemptResponseDto = AttemptListItem

export type AttemptCriterionDetail = {
  strengths?: string[] | null
  limitations?: string[] | null
}

export type AttemptEvaluationIssue = {
  spanText?: string
  suggestion?: string
  correction?: string
  reason?: string
  severity?: 'minor' | 'major'
  startWordIndex?: number
  endWordIndex?: number
}

export type AttemptCoherenceIssue = {
  spanText?: string
  reason?: string
  severity?: 'minor' | 'major'
}

export type AttemptFluencyEvaluation = AttemptCriterionDetail & {
  band?: number | null
}

export type AttemptPronunciationEvaluation = AttemptCriterionDetail & {
  band?: number | null
  confidence?: number | null
}

export type AttemptLexicalEvaluation = AttemptCriterionDetail & {
  band?: number | null
  issues?: AttemptEvaluationIssue[]
}

export type AttemptGrammarEvaluation = AttemptCriterionDetail & {
  band?: number | null
  issues?: AttemptEvaluationIssue[]
}

export type AttemptDetail = AttemptListItem & {
  stages?: StageView[]
  transcript?: string
  evaluation?: {
    overall?: number | null
    fluency?: AttemptFluencyEvaluation
    pronunciation?: AttemptPronunciationEvaluation
    lexical?: AttemptLexicalEvaluation
    grammar?: AttemptGrammarEvaluation
    confidence?: number
    alignmentConfidence?: number
  }
  fluencyMetrics?: AttemptFluencyMetrics
  pronunciationScores?: Record<string, unknown>
  wordAssessments?: AttemptWordAssessment[]
}

export type AttemptFluencyMetrics = Record<string, unknown> & {
  speechDuration?: number
  wordCount?: number
  speechRate?: number
  pauseCount?: number
  fillerCount?: number
  fillers?: string[]
  repetitionCount?: number
  repetitions?: unknown[]
  longPauses?: AttemptPause[]
  pauses?: AttemptPause[]
}

export type AttemptPause = {
  startTime: number
  endTime: number
  duration: number
  afterWordIndex: number
}

export type AttemptWordAssessment = {
  wordIndex: number
  word: string
  accuracyScore?: number
  errorType?: string
  startTime?: number
  endTime?: number
  punctuationAfter?: string
  expectedIpa?: string
  spokenIpa?: string
  phonemes?: AttemptPhonemeAssessment[]
}

export type AttemptPhonemeAssessment = {
  phoneme?: string
  expectedIpa?: string
  spokenIpa?: string
  accuracyScore?: number
}

/** What the signed-in learner practiced in one question set */
export type PracticeSummary = {
  total: number
  practiced: number
  units: { unitId: string; total: number; practiced: number }[]
  questions: { questionId: string; attempts: number; best: number | null }[]
}

export type AttemptQueryType = z.infer<typeof attemptQuerySchema>

export type AttemptLeaderBoardType = {
  id: string
  audioUrl?: string
  duration?: number
  transcript?: string
  scores: {
    overall: number | null
    fluency: number | null
    pronunciation: number | null
    lexical: number | null
    grammar: number | null
  }
  user: {
    id: string
    fullName: string
    avatar?: string
  } | null
  createdAt: string
}

export type GetLeaderboardQueryType = z.infer<typeof getLeaderboardQuerySchema>
export type GetWordAudioQueryType = z.infer<typeof getWordAudioQuerySchema>

export type AttemptUpdatedPayload = {
  attemptId: string
  questionId: string
  mockTestId?: string
  status: AttemptStatus
  stages?: StageView[]
}
