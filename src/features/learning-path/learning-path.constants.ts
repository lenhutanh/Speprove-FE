export const PATH_STAGE = {
  SURVEY: 'SURVEY',
  STARTER: 'STARTER',
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED',
  COMPLETED: 'COMPLETED',
} as const
export type PathStage = (typeof PATH_STAGE)[keyof typeof PATH_STAGE]

export const PACE = { LIGHT: 'LIGHT', NORMAL: 'NORMAL', FAST: 'FAST' } as const
export type Pace = (typeof PACE)[keyof typeof PACE]

export const PACE_LABELS: Record<Pace, string> = {
  LIGHT: 'Nhẹ nhàng',
  NORMAL: 'Vừa phải',
  FAST: 'Tăng tốc',
}

export const LEVEL_SOURCE = {
  ENTERED: 'ENTERED',
  PLACEMENT: 'PLACEMENT',
  SAMPLE: 'SAMPLE',
  MILESTONE: 'MILESTONE',
} as const
export type LevelSource = (typeof LEVEL_SOURCE)[keyof typeof LEVEL_SOURCE]

export const SESSION_KIND = {
  PART_1: 'PART_1',
  PART_2: 'PART_2',
  PART_3: 'PART_3',
  REVIEW: 'REVIEW',
  MINI_TEST: 'MINI_TEST',
  /** Sessions of the starter week, and those planned before stages had themes */
  MIXED: 'MIXED',
} as const
export type SessionKind = (typeof SESSION_KIND)[keyof typeof SESSION_KIND]

/** `REDO`, `VOCAB` and `MOCK` are only in old weeks. */
export const TASK_TYPE = {
  ANSWER: 'ANSWER',
  REVIEW: 'REVIEW',
  REDO: 'REDO',
  VOCAB: 'VOCAB',
  MOCK: 'MOCK',
} as const
export type TaskType = (typeof TASK_TYPE)[keyof typeof TASK_TYPE]

export const STOP_STATE = {
  DONE: 'DONE',
  NEXT: 'NEXT',
  LATER: 'LATER',
} as const
export type StopState = (typeof STOP_STATE)[keyof typeof STOP_STATE]

export const DAY_STATE = {
  DONE: 'DONE',
  NEXT: 'NEXT',
  WAITING: 'WAITING',
} as const
export type DayState = (typeof DAY_STATE)[keyof typeof DAY_STATE]

export const MILESTONE_STATE = {
  PASSED: 'PASSED',
  CURRENT: 'CURRENT',
  LATER: 'LATER',
} as const
export type MilestoneState =
  (typeof MILESTONE_STATE)[keyof typeof MILESTONE_STATE]

export const TEST_STATE = {
  AVAILABLE: 'AVAILABLE',
  IN_PROGRESS: 'IN_PROGRESS',
  SCORING: 'SCORING',
  /** Some answers could not be scored and are recorded again */
  RETRY: 'RETRY',
  SILENT: 'SILENT',
} as const
export type TestState = (typeof TEST_STATE)[keyof typeof TEST_STATE]

export const ENCOURAGEMENT = {
  NEAR_MILESTONE: 'NEAR_MILESTONE',
  LAST_SESSION: 'LAST_SESSION',
} as const
export type Encouragement = (typeof ENCOURAGEMENT)[keyof typeof ENCOURAGEMENT]

export const NEWS_TYPE = {
  STEP_DONE: 'STEP_DONE',
  MILESTONE_PASSED: 'MILESTONE_PASSED',
  /** Many sessions of a stage were missed */
  MANY_MISSED: 'MANY_MISSED',
} as const
export type NewsType = (typeof NEWS_TYPE)[keyof typeof NEWS_TYPE]

export const WEEK_KIND = { STARTER: 'STARTER', PATH: 'PATH' } as const
export type WeekKind = (typeof WEEK_KIND)[keyof typeof WEEK_KIND]

export const SESSION_STATE = {
  DONE: 'DONE',
  STARTED: 'STARTED',
  MISSED: 'MISSED',
  OPEN: 'OPEN',
} as const
export type SessionState = (typeof SESSION_STATE)[keyof typeof SESSION_STATE]

export const CRITERIA = [
  'fluency',
  'lexical',
  'grammar',
  'pronunciation',
] as const
export type Criterion = (typeof CRITERIA)[number]

export const CRITERION_LABELS: Record<Criterion, string> = {
  fluency: 'Trôi chảy và mạch lạc',
  lexical: 'Từ vựng',
  grammar: 'Ngữ pháp',
  pronunciation: 'Phát âm',
}

/** The same criteria inside a sentence. */
export const CRITERION_NAMES: Record<Criterion, string> = {
  fluency: 'độ trôi chảy',
  lexical: 'từ vựng',
  grammar: 'ngữ pháp',
  pronunciation: 'phát âm',
}

/** What to do better, when the examiner wrote nothing for this answer. */
export const CRITERION_TIPS: Record<Criterion, string> = {
  fluency: 'Nói liền mạch hơn, bớt ngắt quãng.',
  lexical: 'Dùng từ phong phú và đúng chủ đề hơn.',
  grammar: 'Chú ý đúng ngữ pháp hơn.',
  pronunciation: 'Phát âm rõ từng từ hơn.',
}

/** Below this band a stage builds the base with Part 1. */
export const FOUNDATION_BELOW = 5

/** A session of this pace often ends sooner: its questions rarely fill the time. */
export const LONGEST_SESSION_MINUTES = 45

export const REVIEW_PAGE_SIZE = 10

/** Numbered as the API numbers them: 1 is Monday. */
export const WEEKDAYS = [
  { value: 1, label: 'Thứ Hai', shortLabel: 'T2' },
  { value: 2, label: 'Thứ Ba', shortLabel: 'T3' },
  { value: 3, label: 'Thứ Tư', shortLabel: 'T4' },
  { value: 4, label: 'Thứ Năm', shortLabel: 'T5' },
  { value: 5, label: 'Thứ Sáu', shortLabel: 'T6' },
  { value: 6, label: 'Thứ Bảy', shortLabel: 'T7' },
  { value: 7, label: 'Chủ nhật', shortLabel: 'CN' },
] as const

export const HISTORY_PAGE_SIZE = 8

export const STUDY_DAYS_MIN = 3
/** With the longest sessions, this many days leave little time to rest. */
/** Full hours that a reminder can come at. */
export const REMINDER_HOURS = Array.from(
  { length: 17 },
  (_, index) => index + 6,
)

export const DENSE_STUDY_DAYS = 6
export const DEFAULT_STUDY_DAYS = [1, 3, 5]

export const BAND_STEP = 0.5
export const SPEAKING_BAND = { MIN: 1, MAX: 9, DEFAULT: 5 } as const
export const TARGET_BAND = { MIN: 4, MAX: 9, DEFAULT: 6.5 } as const

/** Opens the practice page with the way back to today's session. */
export const FROM_PATH = 'learning-path'
