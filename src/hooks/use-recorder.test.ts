import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRecorder } from './use-recorder'

const toastErrorMock = vi.fn()
const startRecordingMock = vi.fn()
const stopRecordingMock = vi.fn()
const destroyMock = vi.fn()
const getBlobMock = vi.fn(() => new Blob(['audio'], { type: 'audio/wav' }))

vi.mock('sonner', () => ({
  toast: {
    error: (...args: unknown[]) => toastErrorMock(...args),
  },
}))

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

vi.mock('@/store', () => ({
  useAppPreference: {
    getState: () => ({ deviceId: '' }),
  },
}))

vi.mock('recordrtc', () => {
  const RecordRTC = vi.fn().mockImplementation(function () {
    return {
      startRecording: startRecordingMock,
      stopRecording: (cb: () => void) => {
        stopRecordingMock()
        cb()
      },
      destroy: destroyMock,
      getBlob: getBlobMock,
    }
  })
  return {
    default: Object.assign(RecordRTC, { StereoAudioRecorder: vi.fn() }),
  }
})

describe('[AC9] useRecorder', () => {
  const stopTrackMock = vi.fn()
  const closeAudioCtxMock = vi.fn(() => Promise.resolve())

  beforeEach(() => {
    toastErrorMock.mockClear()
    startRecordingMock.mockClear()
    stopRecordingMock.mockClear()
    destroyMock.mockClear()
    stopTrackMock.mockClear()
    closeAudioCtxMock.mockClear()

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: stopTrackMock }],
        }),
      },
    })

    class FakeAudioContext {
      state = 'running'
      resume = vi.fn().mockResolvedValue(undefined)
      createMediaStreamSource = vi.fn(() => ({ connect: vi.fn() }))
      createAnalyser = vi.fn(() => ({
        fftSize: 0,
        smoothingTimeConstant: 0,
      }))
      close = closeAudioCtxMock
    }

    vi.stubGlobal('AudioContext', FakeAudioContext)
  })

  it('prevents starting a second recorder while one is already active', async () => {
    const { result } = renderHook(() => useRecorder())

    let first = false
    let second = true
    await act(async () => {
      first = await result.current.startRecording()
      second = await result.current.startRecording()
    })

    expect(first).toBe(true)
    expect(second).toBe(false)
    expect(startRecordingMock).toHaveBeenCalledTimes(1)

    await act(async () => {
      await result.current.stopRecording()
    })
    expect(stopTrackMock).toHaveBeenCalled()
  })

  it('releases stream tracks and AudioContext when initialization fails after opening mic', async () => {
    class FailingAudioContext {
      state = 'running'
      resume = vi.fn().mockResolvedValue(undefined)
      createMediaStreamSource = vi.fn(() => {
        throw new Error('Audio graph failure')
      })
      createAnalyser = vi.fn()
      close = closeAudioCtxMock
    }
    vi.stubGlobal('AudioContext', FailingAudioContext)

    const { result } = renderHook(() => useRecorder())

    let started = true
    await act(async () => {
      started = await result.current.startRecording()
    })

    expect(started).toBe(false)
    expect(result.current.errorKind).toBe('unknown')
    expect(stopTrackMock).toHaveBeenCalledTimes(1)
    expect(closeAudioCtxMock).toHaveBeenCalledTimes(1)
    expect(toastErrorMock).toHaveBeenCalledWith('unknown')
  })

  it('classifies NotAllowedError as permission_denied with translated message', async () => {
    const err = new DOMException('Permission denied', 'NotAllowedError')
    vi.spyOn(navigator.mediaDevices, 'getUserMedia').mockRejectedValueOnce(err)

    const { result } = renderHook(() => useRecorder())

    await act(async () => {
      await result.current.startRecording()
    })

    expect(result.current.errorKind).toBe('permission_denied')
    expect(toastErrorMock).toHaveBeenCalledWith('permission_denied')
  })
})
