import { VOICE_GENDER } from '@/features/voice/voice.constants'
import { VoiceType } from '@/features/voice/voice.type'

export const aria: VoiceType = {
  id: '6a39327951e4e740bc28e90f',
  name: 'Aria',
  voiceCode: 'en-US-AriaNeural',
  gender: VOICE_GENDER.FEMALE,
  locale: 'en-US',
  isDefault: true,
}

export const connor: VoiceType = {
  id: '6a39327951e4e740bc28e911',
  name: 'Connor',
  voiceCode: 'en-IE-ConnorNeural',
  gender: VOICE_GENDER.MALE,
  locale: 'en-IE',
  isDefault: false,
}

export const mockVoices = [aria, connor]
