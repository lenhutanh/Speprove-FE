import messages from '@/messages/vi.json'
import { aria, connor, mockVoices } from '@/testing/fixtures/voice'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import VoiceSelector from './voice-selector'

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

const sources: string[] = []

class FakeAudio {
  constructor(source: string) {
    sources.push(source)
  }
  play = async () => {}
  pause = () => {}
}

let queryClient: QueryClient

function selector(value: string) {
  return (
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <VoiceSelector voices={mockVoices} value={value} onChange={vi.fn()} />
      </QueryClientProvider>
    </NextIntlClientProvider>
  )
}

const pressPlay = () =>
  userEvent.click(screen.getByRole('button', { name: /Nghe thử giọng/ }))

describe('VoiceSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sources.length = 0
    queryClient = new QueryClient()
    vi.stubGlobal('Audio', FakeAudio)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('names a voice with its accent', () => {
    render(selector(aria.id))

    expect(screen.getByRole('combobox')).toHaveTextContent('Aria (Anh-Mỹ)')
  })

  it('plays the sample of the voice selected now', async () => {
    const { rerender } = render(selector(aria.id))
    await pressPlay()
    await waitFor(() => expect(sources).toHaveLength(1))

    rerender(selector(connor.id))
    await pressPlay()

    await waitFor(() => expect(sources).toHaveLength(2))
    expect(sources).toEqual([
      `https://cdn.test/${aria.id}.mp3`,
      `https://cdn.test/${connor.id}.mp3`,
    ])
  })

  it('says so when a sample cannot be fetched', async () => {
    server.use(
      http.get('*/v1/voice/:id/sample-audio', () =>
        HttpResponse.json({ success: false }, { status: 503 }),
      ),
    )
    render(selector(aria.id))

    await pressPlay()

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(messages.voice.sample_error),
    )
  })

  it('fetches a sample once, even after the player is created again', async () => {
    let requests = 0
    server.use(
      http.get('*/v1/voice/:id/sample-audio', () => {
        requests += 1
        return HttpResponse.json({
          success: true,
          data: { audioUrl: 'https://cdn.test/a.mp3' },
        })
      }),
    )
    const first = render(selector(aria.id))
    await pressPlay()
    await waitFor(() => expect(sources).toHaveLength(1))
    first.unmount()

    render(selector(aria.id))
    await pressPlay()

    await waitFor(() => expect(sources).toHaveLength(2))
    expect(requests).toBe(1)
  })
})
