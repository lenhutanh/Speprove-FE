import { vi } from 'vitest'

/** Stands in for `useRecorder`: it records nothing and answers at once. */
export function buildFakeRecorder() {
  const recorder = {
    analyser: null,
    isRecording: false,
    errorKind: null as string | null,
    startRecording: vi.fn(async () => {
      recorder.isRecording = true
      return true
    }),
    stopRecording: vi.fn(async () => {
      recorder.isRecording = false
      return new Blob(['voice'], { type: 'audio/wav' })
    }),
  }
  vi.stubGlobal(
    'URL',
    Object.assign(URL, {
      createObjectURL: () => 'blob:answer',
      revokeObjectURL: () => {},
    }),
  )
  return recorder
}
