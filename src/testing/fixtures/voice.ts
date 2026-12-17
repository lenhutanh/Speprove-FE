import { VOICE_GENDER, VOICE_STATUS } from '@/features/voice/voice.constants'
import type {
  AdminVoiceType,
  EngineVoiceType,
  VoiceType,
} from '@/features/voice/voice.type'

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

export const adminAria: AdminVoiceType = {
  ...aria,
  status: VOICE_STATUS.ACTIVE,
  speed: 1,
  pitch: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

export const adminConnor: AdminVoiceType = {
  ...connor,
  status: VOICE_STATUS.INACTIVE,
  speed: 1.1,
  pitch: 2,
  createdAt: '2026-01-02T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
}

export const adminActiveVoice: AdminVoiceType = {
  ...adminAria,
  id: '6a39327951e4e740bc28e912',
  name: 'Libby',
  voiceCode: 'en-GB-LibbyNeural',
  locale: 'en-GB',
  isDefault: false,
}

export const mockAdminVoices = [adminAria, adminConnor, adminActiveVoice]

export const engineVoices: EngineVoiceType[] = [
  {
    voiceCode: 'en-US-AriaNeural',
    name: 'Aria',
    gender: VOICE_GENDER.FEMALE,
    locale: 'en-US',
    localeName: 'English (United States)',
    inCatalog: true,
  },
  {
    voiceCode: 'en-GB-SoniaNeural',
    name: 'Sonia',
    gender: VOICE_GENDER.FEMALE,
    locale: 'en-GB',
    localeName: 'English (United Kingdom)',
    inCatalog: false,
  },
  {
    voiceCode: 'en-AU-WilliamNeural',
    name: 'William',
    gender: VOICE_GENDER.MALE,
    locale: 'en-AU',
    localeName: 'English (Australia)',
    inCatalog: false,
  },
]
