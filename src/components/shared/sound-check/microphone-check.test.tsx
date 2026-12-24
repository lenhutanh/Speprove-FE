import { useAudioDevices } from '@/hooks/use-audio-devices'
import messages from '@/messages/vi.json'
import { useAppPreference } from '@/store'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MicrophoneCheck } from './microphone-check'

vi.mock('@/hooks', async () => {
  const { useState } = await import('react')
  return {
    useRecorder: () => {
      const [isRecording, setIsRecording] = useState(false)
      return {
        analyser: null,
        isRecording,
        errorKind: null,
        startRecording: async () => setIsRecording(true),
        stopRecording: async () => {
          setIsRecording(false)
          return new Blob(['voice'])
        },
      }
    },
  }
})
vi.mock('recordrtc', () => ({ default: {} }))

const microphone = (deviceId: string, label: string) => ({
  deviceId,
  label,
  kind: 'audioinput',
})

const askForMicrophone = vi.fn()

const Check = () => <MicrophoneCheck devices={useAudioDevices()} />

function openCheck() {
  render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <Check />
    </NextIntlClientProvider>,
  )
}

describe('MicrophoneCheck', () => {
  beforeEach(() => {
    Element.prototype.hasPointerCapture = vi.fn()
    Element.prototype.scrollIntoView = vi.fn()
    vi.stubGlobal(
      'URL',
      Object.assign(URL, {
        createObjectURL: () => 'blob:sample',
        revokeObjectURL: () => {},
      }),
    )
    useAppPreference.setState({ deviceId: null })
    askForMicrophone
      .mockReset()
      .mockResolvedValue({ getTracks: () => [{ stop: () => {} }] })
    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: {
        getUserMedia: askForMicrophone,
        enumerateDevices: async () => [
          microphone('default', 'Default - Built-in'),
          microphone('m-1', 'Built-in'),
          microphone('m-2', 'Headset'),
        ],
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    })
  })

  it('[AC8] keeps the chosen microphone, and follows the computer when none is chosen', async () => {
    openCheck()
    const select = await screen.findByRole('combobox', { name: 'Thiết bị thu' })
    expect(select).toHaveTextContent('Micro mặc định')

    await userEvent.click(select)
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'Micro mặc định',
      'Built-in',
      'Headset',
    ])
    await userEvent.click(screen.getByRole('option', { name: 'Headset' }))

    expect(useAppPreference.getState().deviceId).toBe('m-2')
  })

  it('[AC8] records a sample and plays it back', async () => {
    openCheck()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Nói thử' }),
    )
    await userEvent.click(await screen.findByRole('button', { name: 'Dừng' }))

    expect(
      await screen.findByRole('group', { name: 'Bản nói thử' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nói lại' })).toBeInTheDocument()
  })

  it('says what to do when the microphone is blocked, and tries again', async () => {
    askForMicrophone.mockRejectedValueOnce(
      new DOMException('denied', 'NotAllowedError'),
    )
    openCheck()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'cấp quyền truy cập micro',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }))

    expect(await screen.findByRole('combobox')).toBeInTheDocument()
  })
})
