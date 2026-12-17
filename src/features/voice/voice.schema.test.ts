import { describe, expect, it } from 'vitest'
import { VOICE_LIMITS } from './voice.constants'
import { createVoiceSchema, updateVoiceSchema } from './voice.schema'

const valid = { name: 'Aria', speed: 1, pitch: 0 }

const messageOf = (result: { success: boolean; error?: unknown }) =>
  (result.error as { issues: { message: string }[] } | undefined)?.issues[0]
    ?.message

describe('updateVoiceSchema', () => {
  it('accepts a valid voice', () => {
    expect(updateVoiceSchema.safeParse(valid).success).toBe(true)
  })

  it('trims the name', () => {
    const result = updateVoiceSchema.parse({ ...valid, name: '  Aria  ' })
    expect(result.name).toBe('Aria')
  })

  it('rejects an empty or blank name', () => {
    expect(updateVoiceSchema.safeParse({ ...valid, name: '' }).success).toBe(
      false,
    )
    expect(updateVoiceSchema.safeParse({ ...valid, name: '   ' }).success).toBe(
      false,
    )
  })

  it('checks the name bounds', () => {
    const atMax = 'a'.repeat(VOICE_LIMITS.NAME_MAX)
    expect(updateVoiceSchema.safeParse({ ...valid, name: atMax }).success).toBe(
      true,
    )
    expect(
      updateVoiceSchema.safeParse({ ...valid, name: `${atMax}a` }).success,
    ).toBe(false)
  })

  it.each([0.5, 1, 1.25, 2])('accepts the speed %s', (speed) => {
    expect(updateVoiceSchema.safeParse({ ...valid, speed }).success).toBe(true)
  })

  it.each([0.49, 2.01, 0, -1])('rejects the speed %s', (speed) => {
    expect(updateVoiceSchema.safeParse({ ...valid, speed }).success).toBe(false)
  })

  it('rejects a speed with more than two decimals', () => {
    expect(
      updateVoiceSchema.safeParse({ ...valid, speed: 1.005 }).success,
    ).toBe(false)
  })

  it('accepts a speed with two decimals that is not exact in binary', () => {
    expect(updateVoiceSchema.safeParse({ ...valid, speed: 1.15 }).success).toBe(
      true,
    )
  })

  it.each([-20, 0, 7, 20])('accepts the pitch %s', (pitch) => {
    expect(updateVoiceSchema.safeParse({ ...valid, pitch }).success).toBe(true)
  })

  it.each([-21, 21, 0.5])('rejects the pitch %s', (pitch) => {
    expect(updateVoiceSchema.safeParse({ ...valid, pitch }).success).toBe(false)
  })

  it('reports an emptied number input', () => {
    const speed = updateVoiceSchema.safeParse({ ...valid, speed: '' })
    const pitch = updateVoiceSchema.safeParse({ ...valid, pitch: '' })
    expect(messageOf(speed)).toBe('Vui lòng nhập tốc độ')
    expect(messageOf(pitch)).toBe('Vui lòng nhập cao độ')
  })
})

describe('createVoiceSchema', () => {
  it('accepts a valid voice with a voice code', () => {
    expect(
      createVoiceSchema.safeParse({ ...valid, voiceCode: 'en-US-AriaNeural' })
        .success,
    ).toBe(true)
  })

  it('asks for a voice when the voice code is empty', () => {
    const result = createVoiceSchema.safeParse({ ...valid, voiceCode: '' })
    expect(result.success).toBe(false)
    expect(messageOf(result)).toBe('Vui lòng chọn giọng')
  })

  it('applies the same bounds as the update schema', () => {
    expect(
      createVoiceSchema.safeParse({
        ...valid,
        speed: 3,
        voiceCode: 'en-US-AriaNeural',
      }).success,
    ).toBe(false)
  })
})
