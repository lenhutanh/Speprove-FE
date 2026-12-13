import { VOICE_GENDER } from '@/features/voice/voice.constants'

export type VoiceGender = (typeof VOICE_GENDER)[keyof typeof VOICE_GENDER]

export type VoiceType = {
  id: string
  name: string
  voiceCode: string
  gender: VoiceGender
  locale: string
  isDefault: boolean
}
