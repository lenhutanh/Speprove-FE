import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import React from 'react'
import { describe, expect, it } from 'vitest'
import {
  getVocabularyAudioQueryOptions,
  useGetVocabularyQuery,
} from './vocabulary.query'
import { getVocabularyQuerySchema } from './vocabulary.schema'

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return {
    queryClient,
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  }
}

describe('vocabulary query & schema', () => {
  it('validates questionId, level, and limit', () => {
    expect(
      getVocabularyQuerySchema.safeParse({
        questionId: '6a3932f6b695daf7455cd697',
        level: 'INTERMEDIATE',
        limit: 100,
      }).success,
    ).toBe(true)
    expect(
      getVocabularyQuerySchema.safeParse({ questionId: 'bad-id' }).success,
    ).toBe(false)
  })

  it('fetches vocabulary list with default limit=100 and fetches audio url', async () => {
    let capturedUrl = ''
    server.use(
      http.get('*/api/v1/vocabulary', ({ request }) => {
        capturedUrl = request.url
        return HttpResponse.json({
          success: true,
          data: [
            {
              id: 'v1',
              questionId: '6a3932f6b695daf7455cd697',
              text: 'fast-paced',
              type: 'ADJECTIVE',
              ipaUs: '/ˌfɑːstˈpeɪst/',
              meaning: 'nhịp độ nhanh',
              example: 'a fast-paced city',
              level: 'INTERMEDIATE',
            },
          ],
        })
      }),
      http.get('*/api/v1/vocabulary/v1/audio', ({ request }) => {
        const url = new URL(request.url)
        return HttpResponse.json({
          success: true,
          data: {
            audioUrl: `https://audio/${url.searchParams.get('voiceId')}`,
          },
        })
      }),
    )

    const { queryClient, wrapper } = createWrapper()
    const { result } = renderHook(
      () => useGetVocabularyQuery('6a3932f6b695daf7455cd697', 'INTERMEDIATE'),
      { wrapper },
    )

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(capturedUrl).toContain('questionId=6a3932f6b695daf7455cd697')
    expect(capturedUrl).toContain('level=INTERMEDIATE')
    expect(capturedUrl).toContain('limit=100')
    expect(result.current.data?.data).toHaveLength(1)

    const audioRes = await queryClient.fetchQuery(
      getVocabularyAudioQueryOptions('v1', 'voice-1'),
    )
    expect(audioRes.data.audioUrl).toBe('https://audio/voice-1')
  })
})
