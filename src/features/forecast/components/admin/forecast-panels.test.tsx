import {
  forecastQuestionApiRequest,
  forecastTopicApiRequest,
} from '@/api-requests'
import { PART2_CATEGORY, PART_GROUP, PART_KIND } from '@/constants'
import type { ForecastQuestionType, ForecastTopicType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastPart1Panel } from './forecast-part1-panel'
import { ForecastPart23Panel } from './forecast-part23-panel'

const mockImportTopics = vi.fn()
const mockImportQuestions = vi.fn()

vi.mock('@/hooks', () => ({
  usePermission: () => ({ can: () => true }),
  useDebounce: (v: string) => v,
  useMobile: () => false,
}))

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/admin/forecasts/f1',
}))

vi.mock('@/api-requests', () => ({
  forecastTopicApiRequest: { getList: vi.fn() },
  forecastQuestionApiRequest: { getList: vi.fn() },
}))

vi.mock('@/features/question-bank/question-bank.query', () => ({
  useTopicListQuery: () => ({
    isLoading: false,
    data: {
      data: [{ id: 'bank-t1', name: 'Bank Topic 1' }],
    },
  }),
  useQuestionListQuery: (params: { part?: string }) => ({
    isLoading: false,
    data: {
      data: [
        {
          id: `bank-q-${params.part}`,
          content: `Bank Question ${params.part}`,
          category: PART2_CATEGORY.PERSON,
        },
      ],
    },
  }),
}))

vi.mock('../../forecast.queries', () => ({
  useImportForecastTopicsMutation: () => ({
    mutateAsync: mockImportTopics,
    isPending: false,
  }),
  useImportForecastQuestionsMutation: () => ({
    mutateAsync: mockImportQuestions,
    isPending: false,
  }),
}))

function renderWithQuery(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  )
}

describe('ForecastPart1Panel & ForecastPart23Panel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockImportTopics.mockResolvedValue({ success: true })
    mockImportQuestions.mockResolvedValue({ success: true })
  })

  it('imports topics and Part 1 questions in ForecastPart1Panel', async () => {
    vi.mocked(forecastTopicApiRequest.getList).mockResolvedValue({
      success: true,
      data: [
        {
          id: 'ft1',
          order: 1,
          name: 'Hometown',
          slug: 'hometown',
          topic: { id: 't1', name: 'Hometown', slug: 'hometown' },
          forecast: {
            id: 'f1',
            name: 'Forecast Q1',
            slug: 'q1-2026',
          },
        } satisfies ForecastTopicType,
      ],
    } as never)
    vi.mocked(forecastQuestionApiRequest.getList).mockResolvedValue({
      success: true,
      data: [],
    } as never)

    renderWithQuery(<ForecastPart1Panel forecastId='f1' />)

    await waitFor(() => {
      expect(screen.getByText('Hometown')).toBeInTheDocument()
    })

    // Open topic picker & import
    fireEvent.click(screen.getByRole('button', { name: /Thêm Topic/i }))
    await waitFor(() => {
      expect(screen.getByText('Bank Topic 1')).toBeInTheDocument()
    })
    fireEvent.click(screen.getByText('Bank Topic 1'))
    fireEvent.click(screen.getByRole('button', { name: /Thêm \(1\)/i }))
    await waitFor(() => {
      expect(mockImportTopics).toHaveBeenCalledWith({ topics: ['bank-t1'] })
    })

    // Open question picker & import
    fireEvent.click(screen.getByRole('button', { name: /Thêm câu hỏi/i }))
    await waitFor(() => {
      expect(
        screen.getByText(`Bank Question ${PART_KIND.ONE}`),
      ).toBeInTheDocument()
    })
    fireEvent.click(screen.getByText(`Bank Question ${PART_KIND.ONE}`))
    fireEvent.click(screen.getByRole('button', { name: /Thêm \(1\)/i }))
    await waitFor(() => {
      expect(mockImportQuestions).toHaveBeenCalledWith({
        forecastId: 'f1',
        part: PART_KIND.ONE,
        forecastTopicId: 'ft1',
        questionIds: [`bank-q-${PART_KIND.ONE}`],
      })
    })
  })

  it('imports Cue Cards and Part 3 questions in ForecastPart23Panel', async () => {
    vi.mocked(forecastQuestionApiRequest.getList).mockImplementation(
      (params) => {
        if (params.part === PART_GROUP.PART2) {
          return Promise.resolve({
            success: true,
            data: [
              {
                id: 'fq2',
                questionId: 'q2',
                part: 2,
                order: 1,
                category: PART2_CATEGORY.PERSON,
                content: 'Describe a teacher',
                bulletPoints: [],
                forecast: {
                  id: 'f1',
                  name: 'Forecast Q1',
                  slug: 'q1-2026',
                },
              } satisfies ForecastQuestionType,
            ],
          } as never)
        }
        return Promise.resolve({ success: true, data: [] } as never)
      },
    )

    renderWithQuery(<ForecastPart23Panel forecastId='f1' />)

    await waitFor(() => {
      expect(screen.getAllByText('Describe a teacher').length).toBeGreaterThan(
        0,
      )
    })

    // Open Cue Card picker & import
    fireEvent.click(screen.getByRole('button', { name: /Thêm Cue Card/i }))
    await waitFor(() => {
      expect(
        screen.getByText(`Bank Question ${PART_KIND.TWO}`),
      ).toBeInTheDocument()
    })
    fireEvent.click(screen.getByText(`Bank Question ${PART_KIND.TWO}`))
    fireEvent.click(screen.getByRole('button', { name: /Thêm \(1\)/i }))
    await waitFor(() => {
      expect(mockImportQuestions).toHaveBeenCalledWith({
        forecastId: 'f1',
        part: PART_KIND.TWO,
        questionIds: [`bank-q-${PART_KIND.TWO}`],
      })
    })

    // Open Part 3 picker & import
    fireEvent.click(screen.getByRole('button', { name: /Thêm Part 3/i }))
    await waitFor(() => {
      expect(
        screen.getByText(`Bank Question ${PART_KIND.THREE}`),
      ).toBeInTheDocument()
    })
    fireEvent.click(screen.getByText(`Bank Question ${PART_KIND.THREE}`))
    fireEvent.click(screen.getByRole('button', { name: /Thêm \(1\)/i }))
    await waitFor(() => {
      expect(mockImportQuestions).toHaveBeenCalledWith({
        forecastId: 'f1',
        part: PART_KIND.THREE,
        questionIds: [`bank-q-${PART_KIND.THREE}`],
      })
    })
  })
})
