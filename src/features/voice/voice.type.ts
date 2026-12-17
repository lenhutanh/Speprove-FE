import { VOICE_GENDER, VOICE_STATUS } from '@/features/voice/voice.constants'
import { selectVoiceSchema } from '@/features/voice/voice.schema'
import { z } from 'zod'

export type VoiceGender = (typeof VOICE_GENDER)[keyof typeof VOICE_GENDER]

export type VoiceStatus = (typeof VOICE_STATUS)[keyof typeof VOICE_STATUS]

export type SelectVoiceBodyType = z.infer<typeof selectVoiceSchema>

export type VoiceType = {
  id: string
  name: string
  voiceCode: string
  gender: VoiceGender
  locale: string
  isDefault: boolean
}

export type AdminVoiceType = VoiceType & {
  status: VoiceStatus
  speed: number
  pitch: number
  createdAt: string
  updatedAt: string
}

export type EngineVoiceType = {
  voiceCode: string
  name: string
  gender: VoiceGender
  locale: string
  localeName: string
  inCatalog: boolean
}

export type AdminVoiceListQuery = {
  search?: string
  locale?: string
  gender?: VoiceGender
}

export type CreateVoicePayload = {
  voiceCode: string
  name?: string
  speed?: number
  pitch?: number
}

export type UpdateVoicePayload = {
  name?: string
  speed?: number
  pitch?: number
}

export type SetVoiceStatusPayload = {
  status: Exclude<VoiceStatus, typeof VOICE_STATUS.DRAFT>
}
