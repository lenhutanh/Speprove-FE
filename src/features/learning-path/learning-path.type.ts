import type {
  Criterion,
  DayState,
  LevelSource,
  MilestoneState,
  NewsType,
  Pace,
  PathStage,
  SessionState,
  StopState,
  TaskType,
  TestState,
  WeekKind,
} from '@/features/learning-path/learning-path.constants'
import type { saveGoalSchema } from '@/features/learning-path/learning-path.schema'
import type {
  LevelTestType,
  MockTestType,
} from '@/features/practice/mock-test.constants'
import type { z } from 'zod'

export type SaveGoalBody = z.infer<typeof saveGoalSchema>

export type PathPart = 1 | 2 | 3

export type CriteriaScores = Record<Criterion, number>

export type TaskScores = CriteriaScores & { overall: number }

export type PathTask = {
  id: string
  type: TaskType
  part: PathPart
  points: number
  done: boolean
  /** An answer was sent and waits for its score */
  scoring: boolean
  wordCount: number
  question: {
    id: string
    unitId: string | null
    forecastQuestionId: string | null
    forecastSlug: string | null
    content: string
  } | null
  mockType: MockTestType | null
  attemptId: string | null
  mockTestId: string | null
  result: TaskScores | null
  /** Only for a repeat: the answer it is compared with */
  first: { attemptId: string; result: TaskScores } | null
}

export type PathSession = {
  order: number
  date: string
  minutes: number
  points: number
  tasks: PathTask[]
}

export type PathGoal = {
  targetBand: number
  examDate: string | null
  studyDays: number[]
  pace: Pace
}

export type PathLevel = {
  overall: number
  source: LevelSource
  /** The half band around the measured average; null for an entered band */
  from: number | null
  to: number | null
  criteria: CriteriaScores | null
}

export type LevelTest = {
  kind: LevelTestType
  state: TestState
  mockTestId: string | null
}

export type PathWeek = {
  startDate: string
  endDate: string
  sessionsDone: number
  sessionsPlanned: number
  focus: { criterion: Criterion; part: PathPart; average: number } | null
  days: { date: string; state: DayState }[]
}

export type PathStop = {
  number: number
  state: StopState
  date: string | null
  /** Known for a finished stop */
  session: PathSession | null
}

export type PathStep = {
  number: number
  sessionsDone: number
  sessionsPlanned: number
  reward: number
  stops: PathStop[]
}

export type PathMilestone = {
  band: number
  weeks: number
  state: MilestoneState
  /** 0 when this band was already rewarded */
  reward: number
}

export type PassedMilestone = {
  from: number
  to: number
  weeks: number
  sessions: number
  criterion: Criterion | null
}

export type PathNews = {
  key: string
  type: NewsType
  points: number
  at: string
  passed: PassedMilestone | null
}

export type LearningPath = {
  stage: PathStage
  goal: PathGoal | null
  level: PathLevel | null
  levelHint: { suggested: number } | null
  starter: { parts: { part: PathPart; done: boolean }[] } | null
  test: LevelTest | null
  session: PathSession | null
  week: PathWeek | null
  step: PathStep | null
  journey: { milestones: PathMilestone[] } | null
  tight: { reachableBand: number | null } | null
  news: PathNews[]
  balance: number
}

/** Null when no answer gives the figure */
export type CriteriaAverages = Record<Criterion, number | null>

export type ProgressWeek = {
  number: number
  startDate: string
  criteria: CriteriaAverages | null
  speechRateWpm: number | null
  pausesPerMinute: number | null
}

export type Progress = {
  /** The level tests that counted, oldest first */
  tests: { id: string; kind: LevelTestType; overall: number; at: string }[]
  recent: { answers: number; criteria: CriteriaAverages } | null
  weeks: ProgressWeek[]
}

export type HistorySession = PathSession & { state: SessionState }

export type HistoryWeek = {
  id: string
  kind: WeekKind
  /** Null for a starter week */
  number: number | null
  startDate: string
  endDate: string
  band: number | null
  focus: PathWeek['focus']
  sessions: HistorySession[]
}

export type HistoryParams = { page: number; limit: number }

export type PaceOptionsParams = { from?: number; target?: number }

export type PaceOption = {
  pace: Pace
  minutes: number
  /** By the number of study days, "3" to "7" */
  byDays: Record<
    string,
    { credits: number; weeks: number; totalWeeks: number | null }
  >
}

export type SurveyAnswers = {
  /** Null when the learner does not know it */
  speakingBand: number | null
  /** Null until the learner chooses another one than the suggested target */
  targetBand: number | null
  hasExamDate: boolean
  examDate: string | null
  studyDays: number[]
  pace: Pace
}
