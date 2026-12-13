import { AudioPlayer } from '@/components/shared/audio-player'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const audios: FakeAudio[] = []

class FakeAudio {
  onplay?: () => void
  onpause?: () => void
  playing = false
  currentTime = 0

  constructor() {
    audios.push(this)
  }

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
      expect(screen.getByRole('button')).toHaveAccessibleName('Pause'),
    )
    expect(audios[0].playing).toBe(true)
    expect(resolveUrl).toHaveBeenCalledTimes(1)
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
    expect(screen.getAllByRole('button')[0]).toHaveAccessibleName('Play')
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

  it.each([
    ['a small button plays from the start again', 'minimal', 0],
    ['the player with a seek bar resumes', 'full', 4],
  ] as const)('%s', async (_, variant, expected) => {
    render(
      <AudioPlayer
        variant={variant}
        resolveUrl={async () => 'https://cdn.test/a.mp3'}
      />,
    )
    await pressPlay()
    await waitFor(() => expect(audios[0]?.playing).toBe(true))
    audios[0].currentTime = 4
    await pressPlay()

    await pressPlay()

    expect(audios[0].playing).toBe(true)
    expect(audios[0].currentTime).toBe(expected)
  })
})
