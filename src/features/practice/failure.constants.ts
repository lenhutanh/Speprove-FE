export const SCORING_FAILURE = {
  PROVIDER_TIMEOUT: 'PROVIDER_TIMEOUT',
  PROVIDER_RATE_LIMITED: 'PROVIDER_RATE_LIMITED',
  PROVIDER_UNAVAILABLE: 'PROVIDER_UNAVAILABLE',
  PROVIDER_AUTH_OR_QUOTA: 'PROVIDER_AUTH_OR_QUOTA',
  PROVIDER_REJECTED: 'PROVIDER_REJECTED',
  OUTPUT_INVALID: 'OUTPUT_INVALID',
  STAGE_TIMEOUT: 'STAGE_TIMEOUT',
  JOB_LOST: 'JOB_LOST',
  INTERNAL: 'INTERNAL',
} as const

export type ScoringFailureCode =
  (typeof SCORING_FAILURE)[keyof typeof SCORING_FAILURE]

export const FAILURE_MESSAGE_KEY = {
  [SCORING_FAILURE.PROVIDER_TIMEOUT]: 'provider_timeout',
  [SCORING_FAILURE.PROVIDER_RATE_LIMITED]: 'provider_rate_limited',
  [SCORING_FAILURE.PROVIDER_UNAVAILABLE]: 'provider_unavailable',
  [SCORING_FAILURE.PROVIDER_AUTH_OR_QUOTA]: 'provider_auth_or_quota',
  [SCORING_FAILURE.PROVIDER_REJECTED]: 'provider_rejected',
  [SCORING_FAILURE.OUTPUT_INVALID]: 'output_invalid',
  [SCORING_FAILURE.STAGE_TIMEOUT]: 'stage_timeout',
  [SCORING_FAILURE.JOB_LOST]: 'job_lost',
  [SCORING_FAILURE.INTERNAL]: 'internal',
} as const satisfies Record<ScoringFailureCode, string>

export const GENERIC_FAILURE_KEY = 'generic'

export type FailureMessageKey =
  (typeof FAILURE_MESSAGE_KEY)[ScoringFailureCode] | typeof GENERIC_FAILURE_KEY

export const failureMessageKey = (code: string): FailureMessageKey =>
  FAILURE_MESSAGE_KEY[code as ScoringFailureCode] ?? GENERIC_FAILURE_KEY
