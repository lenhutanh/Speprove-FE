import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  creditPackageKeys,
  useAdminCreditPackageListQuery,
  useCreateCreditPackageMutation,
  useCreditPackageListQuery,
  useDeleteCreditPackageMutation,
  useSetCreditPackageStatusMutation,
  useUpdateCreditPackageMutation,
} from './credit-package.query'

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

  return { Wrapper, invalidateSpy }
}

const invalidatedKeys = (spy: { mock: { calls: unknown[][] } }) =>
  spy.mock.calls.map(
    ([filters]) => (filters as { queryKey: readonly unknown[] }).queryKey,
  )

const ok = (data: unknown = {}) => HttpResponse.json({ success: true, data })

describe('creditPackageKeys', () => {
  it('keeps the admin list under the public key so one invalidation reaches both', () => {
    expect(creditPackageKeys.list()).toEqual(['credit-package', 'list'])
    expect(creditPackageKeys.adminAll()).toEqual([
      'credit-package',
      'admin',
      'all',
    ])
  })
})

describe('admin credit package queries', () => {
  it('[AC2] the public list reads the public route', async () => {
    server.use(http.get('*/v1/credit-package', () => ok([{ id: 'a' }])))
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => useCreditPackageListQuery(), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.data).toEqual([{ id: 'a' }])
  })

  it('[AC4] fetches every package from the admin route', async () => {
    server.use(
      http.get('*/v1/credit-package/all', () => ok([{ id: 'a' }, { id: 'b' }])),
    )
    const { Wrapper } = createWrapper()

    const { result } = renderHook(() => useAdminCreditPackageListQuery(), {
      wrapper: Wrapper,
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.data).toHaveLength(2)
  })

  it('[AC2] create sends price and bonus, then refreshes the admin and the public list', async () => {
    let body: unknown
    server.use(
      http.post('*/v1/credit-package', async ({ request }) => {
        body = await request.json()
        return ok()
      }),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const { result } = renderHook(() => useCreateCreditPackageMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      result.current.mutateAsync({ amount: 30000, bonusPercent: 10 }),
    )

    expect(body).toEqual({ amount: 30000, bonusPercent: 10 })
    expect(invalidatedKeys(invalidateSpy)).toEqual([
      creditPackageKeys.adminAll(),
      creditPackageKeys.list(),
    ])
  })

  it('[AC2] update, status and delete each refresh both lists', async () => {
    const calls: string[] = []
    server.use(
      http.put('*/v1/credit-package/:id', ({ request }) => {
        calls.push(`PUT ${new URL(request.url).pathname}`)
        return ok()
      }),
      http.put('*/v1/credit-package/:id/status', async ({ request }) => {
        calls.push(
          `STATUS ${JSON.stringify(await request.json())} ${new URL(request.url).pathname}`,
        )
        return ok()
      }),
      http.delete('*/v1/credit-package/:id', ({ request }) => {
        calls.push(`DELETE ${new URL(request.url).pathname}`)
        return ok(null)
      }),
    )
    const { Wrapper, invalidateSpy } = createWrapper()
    const update = renderHook(() => useUpdateCreditPackageMutation(), {
      wrapper: Wrapper,
    })
    const status = renderHook(() => useSetCreditPackageStatusMutation(), {
      wrapper: Wrapper,
    })
    const remove = renderHook(() => useDeleteCreditPackageMutation(), {
      wrapper: Wrapper,
    })

    await act(() =>
      update.result.current.mutateAsync({
        id: 'p1',
        body: { amount: 50000, bonusPercent: 15 },
      }),
    )
    await act(() =>
      status.result.current.mutateAsync({
        id: 'p1',
        body: { status: 'ACTIVE' },
      }),
    )
    await act(() => remove.result.current.mutateAsync('p1'))

    expect(calls).toEqual([
      'PUT /api/v1/credit-package/p1',
      'STATUS {"status":"ACTIVE"} /api/v1/credit-package/p1/status',
      'DELETE /api/v1/credit-package/p1',
    ])
    expect(invalidatedKeys(invalidateSpy)).toHaveLength(6)
  })
})
