import messages from '@/messages/vi.json'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Vocabulary } from '../vocabulary.type'
import VocabularyItem from './vocabulary-item'

let currentVoiceId: string | undefined = 'voice-1'

vi.mock('@/store', () => ({
  useAppPreference: () => ({ voiceId: currentVoiceId }),
}))

function renderItem(vocabulary: Vocabulary, variant?: 'default' | 'compact') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <VocabularyItem vocabulary={vocabulary} variant={variant} />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

describe('VocabularyItem', () => {
  beforeEach(() => {
    currentVoiceId = 'voice-1'
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  })

  it('renders IPA, Vietnamese type and level labels', () => {
    renderItem({
      id: 'v1',
      questionId: 'q1',
      text: 'pick up',
      type: 'PHRASAL_VERB',
      ipaUs: '/pɪk ʌp/',
      meaning: 'học lỏm, tiếp thu nhanh',
      example: 'Children pick up languages quickly.',
      level: 'BASIC',
    })

    expect(screen.getByText('pick up')).toBeInTheDocument()
    expect(screen.getByText('US /pɪk ʌp/')).toBeInTheDocument()
    expect(screen.getByText('Cụm động từ')).toBeInTheDocument()
    expect(screen.getByText('Cơ bản')).toBeInTheDocument()
    expect(screen.getByText('học lỏm, tiếp thu nhanh')).toBeInTheDocument()
    expect(
      screen.getByText('Children pick up languages quickly.'),
    ).toBeInTheDocument()
  })

  it('[AC26] shows the CEFR code instead of the level name', () => {
    renderItem({
      id: 'v3',
      questionId: 'q1',
      text: 'vivid',
      type: 'ADJECTIVE',
      meaning: 'sống động',
      example: 'A vivid memory.',
      level: 'INTERMEDIATE',
      cefr: 'B2',
    })

    expect(screen.getByText('B2')).toBeInTheDocument()
    expect(screen.queryByText('Trung cấp')).toBeNull()
  })

  it('omits IPA when absent, falls back on unknown type, and quotes example in compact variant', () => {
    renderItem(
      {
        id: 'v2',
        questionId: 'q1',
        text: 'resilient',
        type: 'UNKNOWN_TYPE' as Vocabulary['type'],
        meaning: 'kiên cường',
        example: 'She is resilient.',
        level: 'ADVANCED',
      },
      'compact',
    )

    expect(screen.getByText('resilient')).toBeInTheDocument()
    expect(screen.getByText('UNKNOWN_TYPE')).toBeInTheDocument()
    expect(screen.getByText('Nâng cao')).toBeInTheDocument()
    expect(screen.getByText('“She is resilient.”')).toBeInTheDocument()
  })

  it('fetches vocabulary audio when play is clicked and skips when voiceId is missing', async () => {
    let requested = 0
    server.use(
      http.get('*/api/v1/vocabulary/v1/audio', () => {
        requested++
        return HttpResponse.json({
          success: true,
          data: { audioUrl: 'https://example.com/audio.mp3' },
        })
      }),
    )

    const user = userEvent.setup()
    const word: Vocabulary = {
      id: 'v1',
      questionId: 'q1',
      text: 'pick up',
      type: 'PHRASAL_VERB',
      meaning: 'học lỏm',
      example: 'pick up quickly',
      level: 'BASIC',
    }

    const { unmount } = renderItem(word)
    await user.click(screen.getByRole('button'))
    await waitFor(() => expect(requested).toBe(1))
    unmount()

    currentVoiceId = undefined
    renderItem(word)
    await user.click(screen.getByRole('button'))
    expect(requested).toBe(1)
  })
})
