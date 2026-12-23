export const SPEAKING_TIME: Record<number, number> = {
  1: 30,
  2: 120,
  3: 45,
}

export const MIN_RECORDING_SECONDS = 10

export const ATTEMPT_STATUS = {
  PENDING: 'PENDING',
  SCORING: 'SCORING',
  DONE: 'DONE',
  FAILED: 'FAILED',
} as const

export type AttemptStatus = (typeof ATTEMPT_STATUS)[keyof typeof ATTEMPT_STATUS]

export const STAGE = {
  ASR: 'ASR',
  PRONUNCIATION: 'PRONUNCIATION',
  JUDGE: 'JUDGE',
} as const

export type Stage = (typeof STAGE)[keyof typeof STAGE]

export const STAGE_ORDER: readonly Stage[] = [
  STAGE.ASR,
  STAGE.PRONUNCIATION,
  STAGE.JUDGE,
]

export const STAGE_STATUS = {
  PENDING: 'PENDING',
  RUNNING: 'RUNNING',
  DONE: 'DONE',
  FAILED: 'FAILED',
  SKIPPED: 'SKIPPED',
} as const

export type StageStatus = (typeof STAGE_STATUS)[keyof typeof STAGE_STATUS]

export const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key'

export const LEADERBOARD_BANDS = [6, 7, 8] as const
export const LEADERBOARD_FROM = LEADERBOARD_BANDS[0]
