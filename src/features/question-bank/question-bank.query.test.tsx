import { CONTENT_STATUS, PART_KIND } from '@/constants'
import { mockThemeOverview } from '@/testing/fixtures/question-bank'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  bankKeys,
  useCreateQuestionMutation,
  useCreateTopicMutation,
  useImportQuestionsMutation,
  useQuestionListQuery,
  useQuestionQuery,
  useSetQuestionStatusMutation,
  useSetThemeOrderMutation,
  useSetTopicStatusMutation,
  useThemeOverviewQuery,
  useTopicListQuery,
  useTopicQuery,
  useUpdateQuestionMutation,
  useUpdateTopicMutation,
} from './question-bank.query'

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }

  return { Wrapper, invalidateSpy }
}

const invalidatedKeys = (spy: { mock: { calls: unknown[][] } }) =>
  spy.mock.calls.map(
    ([filters]) => (filters as { queryKey: readonly unknown[] }).queryKey,
  )

const failure = (message: string) =>
  HttpResponse.json({ success: false, message }, { status: 400 })

describe('bankKeys', () => {
  it('builds stable keys', () => {
    expect(bankKeys.topicsAll()).toEqual(['question-bank', 'topics'])
    expect(bankKeys.topics({ page: 2 })).toEqual([
      'question-bank',
      'topics',
      { page: 2 },
    ])
    expect(bankKeys.topic('t1')).toEqual([
      'question-bank',
      'topics',
      'detail',
      't1',
    ])
    expect(bankKeys.question('q1')).toEqual([
      'question-bank',
      'questions',
      'detail',
      'q1',
    ])
    expect(bankKeys.questions({ part: 1 })).toEqual([
      'question-bank',
      'questions',
      { part: 1 },
    ])
  })
})

describe('themes', () => {
  it('reads the overview, and refreshes the whole bank after a new order', async () => {
    const sent = vi.fn()
    server.use(
      http.get('*/v1/theme', () =>
        HttpResponse.json({ success: true, data: mockThemeOverview }),
      ),
      http.put('*/v1/theme/order', async ({ request }) => {
        sent(await request.json())
        return HttpResponse.json({ success: true })
      }),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const overview = renderHook(() => useThemeOverviewQuery(), {
      wrapper: Wrapper,
    })
    const order = renderHook(() => useSetThemeOrderMutation(), {
      wrapper: Wrapper,
    })

    await waitFor(() =>
      expect(overview.result.current.data?.data).toEqual(mockThemeOverview),
    )
    await act(() => order.result.current.mutateAsync(['b', 'a']))

    expect(sent).toHaveBeenCalledWith({ ids: ['b', 'a'] })
    expect(invalidatedKeys(invalidateSpy)).toEqual([bankKeys.all])
  })
})

describe('bank list queries', () => {
  it('fetches topics and questions with their parameters', async () => {
    const seen: string[] = []
    server.use(
      http.get('*/v1/topic', ({ request }) => {
        seen.push(new URL(request.url).search)
        return HttpResponse.json({
          success: true,
          data: [{ id: 't1', name: 'Music' }],
        })
      }),
      http.get('*/v1/question', ({ request }) => {
        seen.push(new URL(request.url).search)
        return HttpResponse.json({
          success: true,
          data: [{ id: 'q1', content: 'Do you sing?', topicName: 'Music' }],
        })
      }),
    )
    const { Wrapper } = createWrapper()

    const topics = renderHook(
      () => useTopicListQuery({ search: 'mu', status: CONTENT_STATUS.ACTIVE }),
      { wrapper: Wrapper },
    )
    const questions = renderHook(
      () => useQuestionListQuery({ part: PART_KIND.ONE, topicId: 't1' }),
      { wrapper: Wrapper },
    )

    await waitFor(() => {
      expect(topics.result.current.isSuccess).toBe(true)
      expect(questions.result.current.isSuccess).toBe(true)
    })
    expect(topics.result.current.data?.data[0].name).toBe('Music')
    expect(questions.result.current.data?.data[0].topicName).toBe('Music')
    expect(seen).toContain('?search=mu&status=ACTIVE')
    expect(seen).toContain('?part=1&topicId=t1')
  })

  it('does not ask while it is disabled', async () => {
    const asked = vi.fn()
    server.use(
      http.get('*/v1/topic', () => {
        asked()
        return HttpResponse.json({ success: true, data: [] })
      }),
    )
    const { Wrapper } = createWrapper()

    renderHook(() => useTopicListQuery({}, false), { wrapper: Wrapper })
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(asked).not.toHaveBeenCalled()
  })

  it('keeps the rows of the previous page while the next one loads', async () => {
    server.use(
      http.get('*/v1/question', async ({ request }) => {
        const page = new URL(request.url).searchParams.get('page')
        if (page === '2')
          await new Promise((resolve) => setTimeout(resolve, 50))
        return HttpResponse.json({
          success: true,
          data: [{ id: `q${page}`, content: `Page ${page}` }],
        })
      }),
    )
    const { Wrapper } = createWrapper()

    const { result, rerender } = renderHook(
      ({ page }) => useQuestionListQuery({ page }),
      { wrapper: Wrapper, initialProps: { page: 1 } },
    )
    await waitFor(() => expect(result.current.data?.data[0].id).toBe('q1'))
    rerender({ page: 2 })

    expect(result.current.data?.data[0].id).toBe('q1')
    expect(result.current.isPlaceholderData).toBe(true)
    await waitFor(() => expect(result.current.data?.data[0].id).toBe('q2'))
  })
})

describe('bank mutations', () => {
  it('refreshes the bank after a topic is created', async () => {
    server.use(
      http.post('*/v1/topic', () =>
        HttpResponse.json({ success: true, data: { id: 't1' } }),
      ),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const { result } = renderHook(() => useCreateTopicMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      result.current.mutateAsync({ name: 'Music', difficulty: 'MEDIUM' }),
    )

    expect(invalidatedKeys(invalidateSpy)).toEqual([bankKeys.all])
  })

  it('refreshes the bank after a topic is renamed or turned off', async () => {
    server.use(
      http.put('*/v1/topic/:id', () =>
        HttpResponse.json({ success: true, data: { id: 't1' } }),
      ),
      http.put('*/v1/topic/:id/status', () =>
        HttpResponse.json({ success: true, data: { id: 't1' } }),
      ),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const update = renderHook(() => useUpdateTopicMutation(), {
      wrapper: Wrapper,
    })
    const status = renderHook(() => useSetTopicStatusMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      update.result.current.mutateAsync({
        id: 't1',
        body: { name: 'Songs', difficulty: 'MEDIUM' },
      }),
    )
    await act(() =>
      status.result.current.mutateAsync({
        id: 't1',
        body: { status: CONTENT_STATUS.INACTIVE },
      }),
    )

    expect(invalidatedKeys(invalidateSpy)).toEqual([bankKeys.all, bankKeys.all])
  })

  it('refreshes the bank after a question is created, edited, turned off or imported', async () => {
    server.use(
      http.post('*/v1/question', () =>
        HttpResponse.json({ success: true, data: { id: 'q1' } }),
      ),
      http.put('*/v1/question/:id', () =>
        HttpResponse.json({ success: true, data: { id: 'q1' } }),
      ),
      http.put('*/v1/question/:id/status', () =>
        HttpResponse.json({ success: true, data: { id: 'q1' } }),
      ),
      http.post('*/v1/question/import', () =>
        HttpResponse.json({ success: true, data: { created: 2, reused: 1 } }),
      ),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const create = renderHook(() => useCreateQuestionMutation(), {
      wrapper: Wrapper,
    })
    const update = renderHook(() => useUpdateQuestionMutation(), {
      wrapper: Wrapper,
    })
    const status = renderHook(() => useSetQuestionStatusMutation(), {
      wrapper: Wrapper,
    })
    const importer = renderHook(() => useImportQuestionsMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      create.result.current.mutateAsync({
        part: 1,
        content: 'Do you sing?',
        topicId: 't1',
      }),
    )
    await act(() =>
      update.result.current.mutateAsync({
        id: 'q1',
        body: { content: 'New?' },
      }),
    )
    await act(() =>
      status.result.current.mutateAsync({
        id: 'q1',
        body: { status: CONTENT_STATUS.INACTIVE },
      }),
    )
    const report = await act(() =>
      importer.result.current.mutateAsync({
        part: 1,
        topicId: 't1',
        contents: ['A?', 'B?', 'C?'],
      }),
    )

    expect(report.data).toEqual({ created: 2, reused: 1 })
    expect(invalidatedKeys(invalidateSpy)).toEqual(Array(4).fill(bankKeys.all))
  })

  it('also refreshes when a request fails, and keeps the error', async () => {
    server.use(http.post('*/v1/topic', () => failure('Topic already exists')))
    const { Wrapper, invalidateSpy } = createWrapper()
    const { result } = renderHook(() => useCreateTopicMutation(), {
      wrapper: Wrapper,
    })

    await act(async () => {
      await expect(
        result.current.mutateAsync({ name: 'Music', difficulty: 'MEDIUM' }),
      ).rejects.toBeTruthy()
    })

    expect(invalidatedKeys(invalidateSpy)).toEqual([bankKeys.all])
  })
})

describe('reading one record', () => {
  it('reads a topic by its id', async () => {
    server.use(
      http.get('*/v1/topic/:id', ({ params }) =>
        HttpResponse.json({
          success: true,
          data: { id: params.id, name: 'Hometown' },
        }),
      ),
    )
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => useTopicQuery('t1'), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.data).toMatchObject({
      id: 't1',
      name: 'Hometown',
    })
  })

  it('reads a question by its id, and fails once on a missing one', async () => {
    server.use(
      http.get('*/v1/question/:id', () =>
        HttpResponse.json(
          { success: false, message: 'Not found' },
          { status: 404 },
        ),
      ),
    )
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => useQuestionQuery('q1'), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })

  it('sends nothing while it is turned off', () => {
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => useTopicQuery('t1', false), {
      wrapper: Wrapper,
    })

    expect(result.current.fetchStatus).toBe('idle')
  })
})
