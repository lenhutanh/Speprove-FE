import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  useAdminVoiceListQuery,
  useCreateVoiceMutation,
  useEngineVoicesQuery,
  useSetDefaultVoiceMutation,
  useSetVoiceStatusMutation,
  useUpdateVoiceMutation,
  voiceKeys,
} from './voice.query'
import type { AdminVoiceListQuery } from './voice.type'

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
  const removeSpy = vi.spyOn(queryClient, 'removeQueries')

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }

  return { Wrapper, invalidateSpy, removeSpy }
}

const invalidatedKeys = (spy: { mock: { calls: unknown[][] } }) =>
  spy.mock.calls.map(
    ([filters]) => (filters as { queryKey: readonly unknown[] }).queryKey,
  )

const failure = (message: string) =>
  HttpResponse.json({ success: false, message }, { status: 400 })

describe('voiceKeys', () => {
  it('builds stable admin keys', () => {
    expect(voiceKeys.adminAll()).toEqual(['voice', 'admin', 'all'])
    expect(voiceKeys.adminList({ search: 'ar', gender: 'MALE' })).toEqual([
      'voice',
      'admin',
      'all',
      { search: 'ar', gender: 'MALE' },
    ])
    expect(voiceKeys.engineVoices()).toEqual(['voice', 'admin', 'engine'])
  })
})

describe('admin voice queries', () => {
  it('fetches the whole catalog', async () => {
    server.use(
      http.get('*/v1/voice/all', () =>
        HttpResponse.json({
          success: true,
          data: [{ id: 'v1' }, { id: 'v2' }],
        }),
      ),
    )
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => useAdminVoiceListQuery(), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.data).toHaveLength(2)
  })

  it('sends the search and the filters, and drops the empty ones', async () => {
    const seen: string[] = []
    server.use(
      http.get('*/v1/voice/all', ({ request }) => {
        seen.push(new URL(request.url).search)
        return HttpResponse.json({ success: true, data: [] })
      }),
    )
    const { Wrapper } = createWrapper()

    const { result, rerender } = renderHook(
      ({ query }) => useAdminVoiceListQuery(query),
      {
        wrapper: Wrapper,
        initialProps: {
          query: {
            search: 'ar',
            locale: 'en-US',
            gender: 'FEMALE',
          } as AdminVoiceListQuery,
        },
      },
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    rerender({ query: { search: '', locale: undefined, gender: undefined } })
    await waitFor(() => expect(seen).toHaveLength(2))

    expect(seen[0]).toBe('?search=ar&locale=en-US&gender=FEMALE')
    expect(seen[1]).toBe('')
  })

  it('keeps the previous rows while a new search loads', async () => {
    server.use(
      http.get('*/v1/voice/all', ({ request }) => {
        const search = new URL(request.url).searchParams.get('search')
        return HttpResponse.json({
          success: true,
          data: search ? [{ id: 'v2' }] : [{ id: 'v1' }, { id: 'v2' }],
        })
      }),
    )
    const { Wrapper } = createWrapper()

    const { result, rerender } = renderHook(
      ({ search }) => useAdminVoiceListQuery({ search }),
      { wrapper: Wrapper, initialProps: { search: '' } },
    )
    await waitFor(() => expect(result.current.data?.data).toHaveLength(2))
    rerender({ search: 'x' })

    expect(result.current.isPlaceholderData).toBe(true)
    expect(result.current.data?.data).toHaveLength(2)
    await waitFor(() => expect(result.current.data?.data).toHaveLength(1))
  })

  it('fetches the engine voices only when enabled', async () => {
    let requests = 0
    server.use(
      http.get('*/v1/voice/engine-voices', () => {
        requests += 1
        return HttpResponse.json({ success: true, data: [{ voiceCode: 'a' }] })
      }),
    )
    const { Wrapper } = createWrapper()

    const disabled = renderHook(() => useEngineVoicesQuery(false), {
      wrapper: Wrapper,
    })
    expect(disabled.result.current.fetchStatus).toBe('idle')
    expect(requests).toBe(0)

    const enabled = renderHook(() => useEngineVoicesQuery(true), {
      wrapper: Wrapper,
    })
    await waitFor(() => expect(enabled.result.current.isSuccess).toBe(true))
    expect(requests).toBe(1)
  })
})

describe('admin voice mutations', () => {
  it('creates a voice and refreshes the catalog and the engine voices', async () => {
    let body: unknown
    server.use(
      http.post('*/v1/voice', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, data: { id: 'v1' } })
      }),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const { result } = renderHook(() => useCreateVoiceMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      result.current.mutateAsync({
        voiceCode: 'en-US-AriaNeural',
        name: 'Aria',
        speed: 1,
        pitch: 0,
      }),
    )

    expect(body).toEqual({
      voiceCode: 'en-US-AriaNeural',
      name: 'Aria',
      speed: 1,
      pitch: 0,
    })
    expect(invalidatedKeys(invalidateSpy)).toEqual([
      voiceKeys.adminAll(),
      voiceKeys.engineVoices(),
    ])
  })

  it('updates a voice, refreshes the learner list and drops its sample', async () => {
    let body: unknown
    server.use(
      http.put('*/v1/voice/:id', async ({ request, params }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, data: { id: params.id } })
      }),
    )
    const { Wrapper, invalidateSpy, removeSpy } = createWrapper()
    const { result } = renderHook(() => useUpdateVoiceMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      result.current.mutateAsync({ id: 'v1', body: { speed: 1.2 } }),
    )

    expect(body).toEqual({ speed: 1.2 })
    expect(removeSpy).toHaveBeenCalledWith({ queryKey: voiceKeys.sample('v1') })
    expect(invalidatedKeys(invalidateSpy)).toEqual([
      voiceKeys.adminAll(),
      voiceKeys.list(),
    ])
  })

  it('sets the status and refreshes the learner list and default', async () => {
    let body: unknown
    server.use(
      http.put('*/v1/voice/:id/status', async ({ request, params }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, data: { id: params.id } })
      }),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const { result } = renderHook(() => useSetVoiceStatusMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      result.current.mutateAsync({ id: 'v1', body: { status: 'INACTIVE' } }),
    )

    expect(body).toEqual({ status: 'INACTIVE' })
    expect(invalidatedKeys(invalidateSpy)).toEqual([
      voiceKeys.adminAll(),
      voiceKeys.list(),
      voiceKeys.default(),
    ])
  })

  it('makes a voice the default and refreshes the learner list and default', async () => {
    let called = ''
    server.use(
      http.put('*/v1/voice/:id/default', ({ params }) => {
        called = String(params.id)
        return HttpResponse.json({ success: true, data: { id: params.id } })
      }),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const { result } = renderHook(() => useSetDefaultVoiceMutation(), {
      wrapper: Wrapper,
    })

    await act(() => result.current.mutateAsync('v2'))

    expect(called).toBe('v2')
    expect(invalidatedKeys(invalidateSpy)).toEqual([
      voiceKeys.adminAll(),
      voiceKeys.list(),
      voiceKeys.default(),
    ])
  })

  it('refreshes the lists when a request fails', async () => {
    server.use(
      http.put('*/v1/voice/:id/status', () => failure('Make another voice')),
      http.put('*/v1/voice/:id/default', () => failure('Only active')),
      http.post('*/v1/voice', () => failure('Voice name is already used')),
      http.put('*/v1/voice/:id', () => failure('Voice name is already used')),
    )
    const { Wrapper, invalidateSpy, removeSpy } = createWrapper()
    const status = renderHook(() => useSetVoiceStatusMutation(), {
      wrapper: Wrapper,
    })
    const makeDefault = renderHook(() => useSetDefaultVoiceMutation(), {
      wrapper: Wrapper,
    })
    const create = renderHook(() => useCreateVoiceMutation(), {
      wrapper: Wrapper,
    })
    const update = renderHook(() => useUpdateVoiceMutation(), {
      wrapper: Wrapper,
    })

    await expect(
      act(() =>
        status.result.current.mutateAsync({
          id: 'v1',
          body: { status: 'INACTIVE' },
        }),
      ),
    ).rejects.toThrow('Make another voice')
    await expect(
      act(() => makeDefault.result.current.mutateAsync('v1')),
    ).rejects.toThrow('Only active')
    await expect(
      act(() => create.result.current.mutateAsync({ voiceCode: 'x' })),
    ).rejects.toThrow('Voice name is already used')
    await expect(
      act(() =>
        update.result.current.mutateAsync({ id: 'v1', body: { name: 'A' } }),
      ),
    ).rejects.toThrow('Voice name is already used')

    const adminAllCalls = invalidatedKeys(invalidateSpy).filter(
      (key) => key.join('/') === voiceKeys.adminAll().join('/'),
    )
    expect(adminAllCalls).toHaveLength(4)
    expect(removeSpy).not.toHaveBeenCalled()
  })
})
