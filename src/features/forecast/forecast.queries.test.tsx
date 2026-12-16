import { CONTENT_STATUS, FORECAST_STATUS, PART_KIND } from '@/constants'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  forecastAdminKeys,
  useAdminForecastDetail,
  useAdminForecastList,
  useBankQuestionsQuery,
  useBankTopicsQuery,
  useCreateForecastMutation,
  useDeleteForecastMutation,
  useImportForecastMutation,
  useImportForecastQuestionsMutation,
  useImportForecastTopicsMutation,
  useSetForecastStatusMutation,
  useUpdateForecastMutation,
} from './forecast.queries'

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

describe('forecastAdminKeys & forecast.queries', () => {
  it('builds stable query keys', () => {
    expect(forecastAdminKeys.all).toEqual(['admin-forecast'])
    expect(forecastAdminKeys.lists()).toEqual(['admin-forecast', 'list'])
    expect(forecastAdminKeys.list({ page: 2 })).toEqual([
      'admin-forecast',
      'list',
      { page: 2 },
    ])
    expect(forecastAdminKeys.detail('f1')).toEqual([
      'admin-forecast',
      'detail',
      'f1',
    ])
    expect(forecastAdminKeys.bankTopics({ page: 1 })).toEqual([
      'admin-bank-topics',
      { page: 1 },
    ])
    expect(forecastAdminKeys.bankQuestions({ page: 1 })).toEqual([
      'admin-bank-questions',
      { page: 1 },
    ])
  })

  it('fetches admin forecast list, detail, bank topics, and bank questions', async () => {
    server.use(
      http.get('*/v1/forecast/all', () =>
        HttpResponse.json({
          success: true,
          data: [{ id: 'f1', name: 'Q1 Forecast' }],
        }),
      ),
      http.get('*/v1/forecast/:id', ({ params }) =>
        HttpResponse.json({
          success: true,
          data: { id: params.id, name: 'Q1 Forecast' },
        }),
      ),
      http.get('*/v1/topic', () =>
        HttpResponse.json({
          success: true,
          data: [{ id: 't1', name: 'Work' }],
        }),
      ),
      http.get('*/v1/question', () =>
        HttpResponse.json({
          success: true,
          data: [{ id: 'q1', content: 'Do you work?' }],
        }),
      ),
    )

    const { Wrapper } = createWrapper()

    const listHook = renderHook(() => useAdminForecastList({ page: 1 }), {
      wrapper: Wrapper,
    })
    const detailHook = renderHook(() => useAdminForecastDetail('f1'), {
      wrapper: Wrapper,
    })
    const topicsHook = renderHook(
      () => useBankTopicsQuery({ status: CONTENT_STATUS.ACTIVE }, true),
      { wrapper: Wrapper },
    )
    const questionsHook = renderHook(
      () => useBankQuestionsQuery({ part: PART_KIND.ONE }, true),
      { wrapper: Wrapper },
    )

    await waitFor(() => {
      expect(listHook.result.current.isSuccess).toBe(true)
      expect(detailHook.result.current.isSuccess).toBe(true)
      expect(topicsHook.result.current.isSuccess).toBe(true)
      expect(questionsHook.result.current.isSuccess).toBe(true)
    })

    expect(listHook.result.current.data?.data).toHaveLength(1)
    expect(detailHook.result.current.data?.data.id).toBe('f1')
    expect(topicsHook.result.current.data?.data).toHaveLength(1)
    expect(questionsHook.result.current.data?.data).toHaveLength(1)
  })

  it('runs forecast mutations and invalidates expected query keys', async () => {
    server.use(
      http.post('*/v1/forecast', () =>
        HttpResponse.json({ success: true, data: { id: 'f1' } }),
      ),
      http.put('*/v1/forecast/:id', ({ params }) =>
        HttpResponse.json({ success: true, data: { id: params.id } }),
      ),
      http.put('*/v1/forecast/:id/status', ({ params }) =>
        HttpResponse.json({ success: true, data: { id: params.id } }),
      ),
      http.delete('*/v1/forecast/:id', () =>
        HttpResponse.json({ success: true, data: null }),
      ),
      http.post('*/v1/forecast/import', () =>
        HttpResponse.json({ success: true, data: { id: 'f2' } }),
      ),
      http.post('*/v1/forecast/:id/import-topics', () =>
        HttpResponse.json({ success: true, data: null }),
      ),
      http.post('*/v1/forecast-question/import', () =>
        HttpResponse.json({ success: true, data: null }),
      ),
    )

    const { Wrapper, invalidateSpy, removeSpy } = createWrapper()

    const createHook = renderHook(() => useCreateForecastMutation(), {
      wrapper: Wrapper,
    })
    await createHook.result.current.mutateAsync({
      quarter: 2,
      year: 2026,
    })

    const updateHook = renderHook(() => useUpdateForecastMutation(), {
      wrapper: Wrapper,
    })
    await updateHook.result.current.mutateAsync({
      id: 'f1',
      body: { name: 'Forecast Q2 Updated' },
    })

    const statusHook = renderHook(() => useSetForecastStatusMutation(), {
      wrapper: Wrapper,
    })
    await statusHook.result.current.mutateAsync({
      id: 'f1',
      body: { status: FORECAST_STATUS.PUBLISHED },
    })

    const deleteHook = renderHook(() => useDeleteForecastMutation(), {
      wrapper: Wrapper,
    })
    await deleteHook.result.current.mutateAsync('f1')
    expect(removeSpy).toHaveBeenCalledWith({
      queryKey: forecastAdminKeys.detail('f1'),
    })

    const importForecastHook = renderHook(() => useImportForecastMutation(), {
      wrapper: Wrapper,
    })
    await importForecastHook.result.current.mutateAsync({
      quarter: 3,
      year: 2026,
      part1: [],
      part23: [],
    })

    const importTopicsHook = renderHook(
      () => useImportForecastTopicsMutation('f1'),
      { wrapper: Wrapper },
    )
    await importTopicsHook.result.current.mutateAsync({ topics: ['t1'] })

    const importQuestionsHook = renderHook(
      () => useImportForecastQuestionsMutation('f1'),
      { wrapper: Wrapper },
    )
    await importQuestionsHook.result.current.mutateAsync({
      forecastId: 'f1',
      part: PART_KIND.ONE,
      forecastTopicId: 'ft1',
      questionIds: ['q1'],
    })

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: forecastAdminKeys.lists(),
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['forecast-topic-list'],
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['forecast-question-list'],
    })
  })
})
