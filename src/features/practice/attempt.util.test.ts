import { describe, expect, it } from 'vitest'
import {
  keyForRecording,
  newIdempotencyKey,
  recordingFile,
} from './attempt.util'

describe('attempt.util', () => {
  it('[AC8] names and types the recording after its real format', () => {
    const wav = recordingFile(new Blob(['a'], { type: 'audio/wav' }))
    const webm = recordingFile(
      new Blob(['a'], { type: 'audio/webm;codecs=opus' }),
    )
    const untyped = recordingFile(new Blob(['a']))

    expect([wav.name, wav.type]).toEqual(['recording.wav', 'audio/wav'])
    expect([webm.name, webm.type]).toEqual(['recording.webm', 'audio/webm'])
    expect([untyped.name, untyped.type]).toEqual(['recording.wav', 'audio/wav'])
  })

  it('[AC8] makes a different key each time', () => {
    expect(newIdempotencyKey()).not.toBe(newIdempotencyKey())
  })

  it('[AC8] reuses the key for the same recording', () => {
    const blob = new Blob(['a'])
    const first = keyForRecording(null, blob)

    expect(keyForRecording(first, blob)).toBe(first)
  })

  it('[AC8] makes a new key for a new recording', () => {
    const first = keyForRecording(null, new Blob(['a']))
    const second = keyForRecording(first, new Blob(['a']))

    expect(second.key).not.toBe(first.key)
  })
})
