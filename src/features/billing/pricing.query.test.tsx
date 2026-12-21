import { mockPricing } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  pricingKeys,
  usePricingQuery,
  useUpdatePricingMutation,
} from './pricing.query'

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

describe('usePricingQuery', () => {
  it('fetches the list of prices once under one key', async () => {
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => usePricingQuery(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.data).toEqual(mockPricing)
    expect(pricingKeys.all).toEqual(['pricing'])
  })

  it('reports an error when the request fails', async () => {
    server.use(
      http.get('*/v1/pricing', () =>
        HttpResponse.json({ success: false, message: 'boom' }, { status: 500 }),
      ),
    )
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => usePricingQuery(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.data).toBeUndefined()
  })
})

describe('useUpdatePricingMutation', () => {
  it('sends the points to the rule and refreshes the list', async () => {
    let received: unknown
    let url = ''
    server.use(
      http.put('*/v1/pricing/:id', async ({ request }) => {
        received = await request.json()
        url = request.url
        return HttpResponse.json({
          success: true,
          data: { ...mockPricing[1], points: 25 },
        })
      }),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const { result } = renderHook(() => useUpdatePricingMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      result.current.mutateAsync({ id: 'pr-2', body: { points: 25 } }),
    )

    expect(received).toEqual({ points: 25 })
    expect(url).toContain('/v1/pricing/pr-2')
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: pricingKeys.all,
    })
  })

  it('keeps the error and still refreshes the list when the update fails', async () => {
    server.use(
      http.put('*/v1/pricing/:id', () =>
        HttpResponse.json(
          { success: false, message: 'Not found' },
          { status: 404 },
        ),
      ),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const { result } = renderHook(() => useUpdatePricingMutation(), {
      wrapper: Wrapper,
    })

    await act(async () => {
      await expect(
        result.current.mutateAsync({ id: 'missing', body: { points: 25 } }),
      ).rejects.toBeDefined()
    })

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: pricingKeys.all })
  })
})
