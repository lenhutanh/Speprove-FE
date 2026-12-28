import type {
  Criterion,
  DayState,
  Encouragement,
  LevelSource,
  MilestoneState,
  NewsType,
  Pace,
  PathStage,
  SessionKind,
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

export type PathQuestion = {
  id: string
  unitId: string | null
  forecastQuestionId: string | null
  forecastSlug: string | null
  content: string
}

export type PathTask = {
  id: string
  type: TaskType
  part: PathPart
  points: number
  done: boolean
  /** An answer was sent and waits for its score */
  scoring: boolean
  wordCount: number
  question: PathQuestion | null
  /** The topic of Part 1 or the cue card of Part 3. Null for a cue card itself, and in the diary */
  unitName: string | null
  mockType: MockTestType | null
  attemptId: string | null
  mockTestId: string | null
  result: TaskScores | null
  /** Only for a review or a repeat: the answer it is compared with */
  first: { attemptId: string; result: TaskScores } | null
}

/** `mock`: in the last 30 days before the exam a full mock test can take its place. */
export type SessionTest = {
  state: TestState
  mockTestId: string | null
  mock: { type: MockTestType; points: number } | null
}

export type PathSession = {
  /** Null in weeks saved before sessions had an id */
  id: string | null
  kind: SessionKind
  /** The place in the stage; null in the starter week and in old weeks */
  number: number | null
  order: number
  date: string
  minutes: number
  points: number
  tasks: PathTask[]
  /** Only for the Mini test that is open now */
  test: SessionTest | null
}

export type PathGoal = {
  targetBand: number
  examDate: string | null
  studyDays: number[]
  pace: Pace
}

/** What the goal form edits. */
export type GoalDraft = PathGoal & {
  /** Null when it is not known */
  speakingBand: number | null
}

export type PathLevel = {
  overall: number
  source: LevelSource
  /** The half band around the measured average; null for an entered band */
  from: number | null
  to: number | null
  criteria: CriteriaScores | null
  /** The highest band of a placement or milestone test, the lower limit of the band */
  measured: number | null
  /** The practice average with one decimal */
  practice: number | null
  /** The score of the newest finished stage with one decimal: it opens the milestone test */
  stageScore: number | null
}

export type LevelTest = {
  kind: LevelTestType
  state: TestState
  mockTestId: string | null
  /** 0 for a free test */
  points: number
}

export type StartTestBody = { kind: LevelTestType; acceptedPoints: number }

/** `part` is null when no session moved to a weak part, `criterion` without a score. */
export type StageFocus = { part: PathPart | null; criterion: Criterion | null }

/** What a stage gave, once its test is done. */
export type StageReport = {
  stage: number
  themes: { id: string; name: string }[]
  parts: { part: PathPart; practice: number | null; test: number | null }[]
  grown: Criterion | null
  weak: Criterion | null
  /** The work of the next stage */
  next: StageFocus
  points: number
}

/** A learned question that is worth repeating. */
export type ReviewItem = {
  question: PathQuestion
  part: PathPart
  band: number
  attemptId: string
  improve: { criterion: Criterion; text: string | null } | null
  spokenAt: string
}

export type PathWeek = {
  startDate: string
  endDate: string
  sessionsDone: number
  sessionsPlanned: number
  focus: StageFocus | null
  days: { date: string; kind: SessionKind; state: DayState }[]
}

export type PathStop = {
  number: number
  kind: SessionKind
  state: StopState
  date: string | null
  /** Known for a finished stop */
  session: PathSession | null
}

export type PathStep = {
  number: number
  sessionsDone: number
  sessionsPlanned: number
  themes: { id: string; name: string }[]
  focus: StageFocus
  rewards: { sessions: number; test: number }
  stops: PathStop[]
  /** The test of the stage before, when it has a report */
  lastTestId: string | null
}

export type PathMilestone = {
  band: number
  weeks: number
  state: MilestoneState
  /** 0 when this band was already rewarded */
  reward: number
  passedAt?: string | null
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
  /** The stage; null in the starter phase */
  step: PathStep | null
  /** "Nên ôn": the first questions of the list */
  review: ReviewItem[]
  encouragement: Encouragement | null
  journey: { milestones: PathMilestone[] } | null
  tight: { reachableBand: number | null } | null
  news: PathNews[]
  /** Null before the survey */
  reminder: ReminderSetting | null
  balance: number
}

/** `hour` is a full hour in Vietnam */
export type ReminderSetting = { isOn: boolean; hour: number }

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

export type PageParams = { page: number; limit: number }

export type PaceOptionsParams = {
  from?: number
  target?: number
  examDate?: string
}

export type PaceEstimate = {
  credits: number
  weeks: number
  totalWeeks: number | null
  /** Whether the target is reached before the exam. Null when it cannot be told */
  fits: boolean | null
  /** The highest band before the exam, when the target does not fit. Null when not even half a band does */
  reachableBand: number | null
}

export type PaceOption = {
  pace: Pace
  minutes: number
  /** By the number of study days, "3" to "7" */
  byDays: Record<string, PaceEstimate>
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
