import { describe, expect, it } from 'vitest'
import { VOICE_GENDER } from './voice.constants'
import type { EngineVoiceType } from './voice.type'
import { groupEngineVoices } from './voice.util'

const engineVoice = (
  voiceCode: string,
  locale: string,
  name = voiceCode,
): EngineVoiceType => ({
  voiceCode,
  name,
  gender: VOICE_GENDER.FEMALE,
  locale,
  localeName: locale,
  inCatalog: false,
})

describe('groupEngineVoices', () => {
  it('returns no group for no voice', () => {
    expect(groupEngineVoices([])).toEqual([])
  })

  it('groups the voices by locale', () => {
    const groups = groupEngineVoices([
      engineVoice('a', 'en-GB'),
      engineVoice('b', 'en-US'),
      engineVoice('c', 'en-GB'),
    ])

    expect(groups.map((group) => group.locale)).toEqual(['en-GB', 'en-US'])
    expect(groups[0].voices.map((voice) => voice.voiceCode)).toEqual(['a', 'c'])
    expect(groups[1].voices.map((voice) => voice.voiceCode)).toEqual(['b'])
  })

  it('keeps the order of the engine', () => {
    const groups = groupEngineVoices([
      engineVoice('z', 'en-US'),
      engineVoice('a', 'en-US'),
    ])

    expect(groups[0].voices.map((voice) => voice.voiceCode)).toEqual(['z', 'a'])
  })
})
