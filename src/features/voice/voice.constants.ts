export const VOICE_GENDER = {
  FEMALE: 'FEMALE',
  MALE: 'MALE',
} as const

export const VOICE_STATUS = {
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const

export const VOICE_LIMITS = {
  NAME_MIN: 1,
  NAME_MAX: 50,
  SPEED_MIN: 0.5,
  SPEED_MAX: 2,
  SPEED_DECIMALS: 2,
  PITCH_MIN: -20,
  PITCH_MAX: 20,
} as const

export const VOICE_DEFAULTS = {
  SPEED: 1,
  PITCH: 0,
} as const

export const VOICE_PERMISSION = {
  LIST: 'VOICE:LIST',
  CREATE: 'VOICE:CREATE',
  UPDATE: 'VOICE:UPDATE',
} as const
