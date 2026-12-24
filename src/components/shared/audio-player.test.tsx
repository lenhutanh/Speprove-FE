import { AudioPlayer, SoundButton } from '@/components/shared/audio-player'
import { useAppPreference } from '@/store'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const audios: FakeAudio[] = []

class FakeAudio {
  onplay?: () => void
  onpause?: () => void
  onloadedmetadata?: () => void
  duration = NaN
  volume = 1
  sinkId = ''
  playing = false
  currentTime = 0

  constructor() {
    audios.push(this)
  }

  setSinkId = vi.fn(async (id: string) => {
    this.sinkId = id
  })

  play = vi.fn(async () => {
    this.playing = true
    this.onplay?.()
  })

  pause = vi.fn(() => {
    this.playing = false
    this.onpause?.()
  })
}

const pressPlay = (index = 0) =>
  userEvent.click(screen.getAllByRole('button')[index])

describe('AudioPlayer', () => {
  beforeEach(() => {
    audios.length = 0
    vi.stubGlobal('Audio', FakeAudio)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps playing the audio it fetched on the first press, and fetches it once', async () => {
    const resolveUrl = vi.fn(async () => 'https://cdn.test/a.mp3')
    render(<AudioPlayer resolveUrl={resolveUrl} />)

    await pressPlay()

    await waitFor(() =>
      expect(screen.getByRole('button')).toHaveAccessibleName('Tạm dừng'),
    )
    expect(audios[0].playing).toBe(true)
    expect(resolveUrl).toHaveBeenCalledTimes(1)
  })

  it('[AC25] plays through the speaker and at the volume of the settings, also after they change', async () => {
    useAppPreference.setState({ speakerId: 's-2', volume: 0.4 })
    render(<AudioPlayer url='https://cdn.test/a.mp3' />)
    expect(audios[0]).toMatchObject({ sinkId: 's-2', volume: 0.4 })

    act(() => useAppPreference.setState({ speakerId: null, volume: 1 }))
    expect(audios[0]).toMatchObject({ sinkId: '', volume: 1 })
  })

  it('stops the other player when one starts', async () => {
    render(
      <>
        <AudioPlayer resolveUrl={async () => 'https://cdn.test/a.mp3'} />
        <AudioPlayer resolveUrl={async () => 'https://cdn.test/b.mp3'} />
      </>,
    )

    await pressPlay(0)
    await waitFor(() => expect(audios[0]?.playing).toBe(true))
    await pressPlay(1)

    await waitFor(() => expect(audios[1]?.playing).toBe(true))
    expect(audios[0].playing).toBe(false)
    expect(screen.getAllByRole('button')[0]).toHaveAccessibleName('Nghe')
  })

  it('stops audio fetched on press when the player is removed', async () => {
    const { unmount } = render(
      <AudioPlayer resolveUrl={async () => 'https://cdn.test/a.mp3'} />,
    )
    await pressPlay()
    await waitFor(() => expect(audios[0]?.playing).toBe(true))

    unmount()

    expect(audios[0].playing).toBe(false)
  })

  it('starts nothing when removed before the URL arrives', async () => {
    let deliver: (url: string) => void = () => {}
    const resolveUrl = () =>
      new Promise<string>((resolve) => {
        deliver = resolve
      })
    const { unmount } = render(<AudioPlayer resolveUrl={resolveUrl} />)
    await pressPlay()

    unmount()
    deliver('https://cdn.test/a.mp3')
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(audios).toHaveLength(0)
  })

  const playPauseAt4AndPlay = async () => {
    await pressPlay()
    await waitFor(() => expect(audios[0]?.playing).toBe(true))
    audios[0].currentTime = 4
    await pressPlay()
    await pressPlay()
    expect(audios[0].playing).toBe(true)
  }

  it('resumes a recording where it was paused', async () => {
    render(<AudioPlayer resolveUrl={async () => 'https://cdn.test/a.mp3'} />)

    await playPauseAt4AndPlay()

    expect(audios[0].currentTime).toBe(4)
  })

  it('plays a short sound from its start again', async () => {
    render(
      <SoundButton
        label='Nghe câu hỏi'
        resolveUrl={async () => 'https://cdn.test/a.mp3'}
      />,
    )

    await playPauseAt4AndPlay()

    expect(audios[0].currentTime).toBe(0)
  })

  it('moves in the recording and tells the time', async () => {
    render(<AudioPlayer url='https://cdn.test/a.mp3' />)
    audios[0].duration = 42
    act(() => audios[0].onloadedmetadata?.())

    fireEvent.change(
      screen.getByRole('slider', { name: 'Vị trí trong bản thu' }),
      { target: { value: '7' } },
    )

    expect(audios[0].currentTime).toBe(7)
    expect(screen.getByText('0:07 / 0:42')).toBeInTheDocument()
  })
})
