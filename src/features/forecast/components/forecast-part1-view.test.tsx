import {
  forecastQuestionApiRequest,
  forecastTopicApiRequest,
} from '@/api-requests'
import TopicListSection from '@/app/[locale]/(app)/forecast/_components/topic-list'
import { PART_GROUP } from '@/constants'
import type { ForecastQuestionType, ForecastTopicType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastPart1View } from './forecast-part1-view'

vi.mock('@/hooks', () => ({
  useDebounce: (v: string) => v,
  useMobile: () => false,
}))

vi.mock('@/i18n/navigation', () => ({
  Link: ({
    href,
    children,
    className,
  }: {
    href: string
    children: ReactNode
    className?: string
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/forecast/test',
}))

vi.mock('@/api-requests', () => ({
  forecastTopicApiRequest: {
    getList: vi.fn(),
  },
  forecastQuestionApiRequest: {
    getList: vi.fn(),
  },
}))

const mockForecastSummary = {
  id: 'f1',
  name: 'Forecast Q1',
  slug: 'q1-2026',
}

const mockTopics: ForecastTopicType[] = [
  {
    id: 'ft1',
    order: 1,
    name: 'Hometown',
    slug: 'hometown',
    topic: { id: 't1', name: 'Hometown', slug: 'hometown' },
    forecast: mockForecastSummary,
  },
  {
    id: 'ft2',
    order: 2,
    name: 'Work & Study',
    slug: 'work-study',
    topic: { id: 't2', name: 'Work & Study', slug: 'work-study' },
    forecast: mockForecastSummary,
  },
]

const mockQuestions: ForecastQuestionType[] = [
  {
    id: 'fq1',
    questionId: 'q1',
    part: 1,
    order: 1,
    content: 'Where is your hometown?',
  } as ForecastQuestionType,
]

function renderWithQuery(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  )
}

describe('ForecastPart1View & TopicListSection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders topics, loads questions for selected topic, and supports switching & searching', async () => {
    vi.mocked(forecastTopicApiRequest.getList).mockResolvedValue({
      success: true,
      data: mockTopics,
      meta: {
        page: 1,
        limit: 12,
        total: 2,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    } as never)
    vi.mocked(forecastQuestionApiRequest.getList).mockResolvedValue({
      success: true,
      data: mockQuestions,
    } as never)

    renderWithQuery(<TopicListSection forecastId='f1' forecastSlug='q1-2026' />)

    await waitFor(() => {
      expect(screen.getByText('Hometown')).toBeInTheDocument()
      expect(screen.getByText('Where is your hometown?')).toBeInTheDocument()
    })

    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      '/forecast/q1-2026/practice/fq1',
    )

    // Switch topic
    fireEvent.click(screen.getByText('Work & Study'))
    await waitFor(() => {
      expect(forecastQuestionApiRequest.getList).toHaveBeenCalledWith(
        expect.objectContaining({
          part: PART_GROUP.PART1,
          forecastTopicId: 'ft2',
        }),
      )
    })

    // Filter and clear search
    const searchInput = screen.getByPlaceholderText('Tìm chủ đề...')
    fireEvent.change(searchInput, { target: { value: 'Home' } })
    expect(searchInput).toHaveValue('Home')

    fireEvent.click(screen.getByLabelText('Xoá tìm kiếm'))
    expect(searchInput).toHaveValue('')
  })

  it('renders empty states when no topics or no questions exist', async () => {
    vi.mocked(forecastTopicApiRequest.getList).mockResolvedValue({
      success: true,
      data: [],
    } as never)

    renderWithQuery(
      <ForecastPart1View
        forecastId='f1'
        listAction={<button type='button'>Add Topic</button>}
      />,
    )

    await waitFor(() => {
      expect(screen.getByText('Chưa có chủ đề Part 1 nào.')).toBeInTheDocument()
      expect(
        screen.getByText('Chọn một chủ đề để xem danh sách câu hỏi Part 1.'),
      ).toBeInTheDocument()
    })
  })
})
