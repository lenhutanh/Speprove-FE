import { accountKeys } from '@/queries'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  learningPathKeys,
  useFinishSessionMutation,
  useLearningPathQuery,
  usePaceOptionsQuery,
  useSaveGoalMutation,
  useStartLevelTestMutation,
} from './learning-path.query'

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }

  return { Wrapper, queryClient, invalidateSpy }
}

const ok = (data: unknown) => HttpResponse.json({ success: true, data })

describe('learning path queries', () => {
  it('[AC21] reads the path of the signed-in learner', async () => {
    server.use(
      http.get('*/v1/learning-path/me', () => ok({ stage: 'STARTER' })),
    )
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => useLearningPathQuery(), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.data.stage).toBe('STARTER')
  })

  it('[AC47] asks for the paces between the two bands, without an unknown one', async () => {
    const asked: string[] = []
    server.use(
      http.get('*/v1/learning-path/pace-options', ({ request }) => {
        asked.push(new URL(request.url).search)
        return ok([])
      }),
    )
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => usePaceOptionsQuery({ target: 6.5 }), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(asked).toEqual(['?target=6.5'])
  })

  it('[AC26] shows the new path at once and reloads the profile after a change', async () => {
    let body: unknown
    server.use(
      http.put('*/v1/learning-path/goal', async ({ request }) => {
        body = await request.json()
        return ok({ stage: 'ACTIVE' })
      }),
    )
    const { Wrapper, queryClient, invalidateSpy } = createWrapper()
    const goal = {
      targetBand: 6.5,
      examDate: null,
      studyDays: [1, 3, 5],
      pace: 'NORMAL' as const,
    }

    const { result } = renderHook(() => useSaveGoalMutation(), {
      wrapper: Wrapper,
    })
    await act(() => result.current.mutateAsync(goal))

    expect(body).toEqual(goal)
    expect(queryClient.getQueryData(learningPathKeys.mine())).toMatchObject({
      data: { stage: 'ACTIVE' },
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: accountKeys.profile(),
    })
  })

  it('[AC7] reads the path again after a test was asked for, also when it was refused', async () => {
    server.use(
      http.post('*/v1/learning-path/test', () =>
        HttpResponse.json({ success: false }, { status: 409 }),
      ),
    )
    const { Wrapper, invalidateSpy } = createWrapper()

    const { result } = renderHook(() => useStartLevelTestMutation(), {
      wrapper: Wrapper,
    })
    await act(() =>
      result.current
        .mutateAsync({ kind: 'placement', acceptedPoints: 0 })
        .catch(() => undefined),
    )

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: learningPathKeys.mine(),
    })
  })

  it('[learning-path-v2 AC53] closes a session and keeps the path that comes back', async () => {
    let id: unknown
    server.use(
      http.put('*/v1/learning-path/session/:id/finish', ({ params }) => {
        id = params.id
        return ok({ stage: 'ACTIVE' })
      }),
    )
    const { Wrapper, queryClient } = createWrapper()

    const { result } = renderHook(() => useFinishSessionMutation(), {
      wrapper: Wrapper,
    })
    await act(() => result.current.mutateAsync('session-1'))

    expect(id).toBe('session-1')
    expect(queryClient.getQueryData(learningPathKeys.mine())).toBeTruthy()
  })

  it('[learning-path-v2 AC53] reads the path again when the session was closed elsewhere', async () => {
    server.use(
      http.put('*/v1/learning-path/session/:id/finish', () =>
        HttpResponse.json({ success: false }, { status: 409 }),
      ),
    )
    const { Wrapper, invalidateSpy } = createWrapper()

    const { result } = renderHook(() => useFinishSessionMutation(), {
      wrapper: Wrapper,
    })
    await act(() =>
      result.current.mutateAsync('session-1').catch(() => undefined),
    )

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: learningPathKeys.mine(),
    })
  })
})
