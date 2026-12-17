import type { EngineVoiceType } from '@/features/voice/voice.type'

export type EngineVoiceGroup = {
  locale: string
  voices: EngineVoiceType[]
}

export const groupEngineVoices = (
  voices: EngineVoiceType[],
): EngineVoiceGroup[] => {
  const groups = new Map<string, EngineVoiceType[]>()

  for (const voice of voices) {
    const group = groups.get(voice.locale)
    if (group) {
      group.push(voice)
    } else {
      groups.set(voice.locale, [voice])
    }
  }

  return Array.from(groups, ([locale, grouped]) => ({
    locale,
    voices: grouped,
  }))
}
