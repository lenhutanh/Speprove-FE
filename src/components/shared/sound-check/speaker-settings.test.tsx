import type { AudioDevices } from '@/hooks/use-audio-devices'
import { useAppPreference } from '@/store'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { SpeakerSettings } from './speaker-settings'

const speaker = (deviceId: string, label: string) =>
  ({ deviceId, label, kind: 'audiooutput' }) as MediaDeviceInfo

const devices = {
  speakers: [speaker('s-1', 'Loa máy'), speaker('s-2', 'Tai nghe')],
} as AudioDevices

const media = HTMLMediaElement.prototype as { setSinkId?: unknown }

beforeEach(() => {
  Element.prototype.hasPointerCapture = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  useAppPreference.setState({ speakerId: null, volume: 1 })
})

afterEach(() => {
  delete media.setSinkId
})

it('[AC25] keeps the chosen speaker and the volume', async () => {
  media.setSinkId = vi.fn()
  render(<SpeakerSettings devices={devices} />)

  await userEvent.click(screen.getByRole('combobox', { name: 'Thiết bị phát' }))
  await userEvent.click(screen.getByRole('option', { name: 'Tai nghe' }))
  fireEvent.change(screen.getByRole('slider', { name: 'Âm lượng' }), {
    target: { value: '80' },
  })

  expect(useAppPreference.getState()).toMatchObject({
    speakerId: 's-2',
    volume: 0.8,
  })
  expect(screen.getByText('80%')).toBeInTheDocument()
})

it('offers no choice of a speaker where the browser has none', () => {
  render(<SpeakerSettings devices={devices} />)

  expect(screen.queryByRole('combobox')).toBeNull()
})
