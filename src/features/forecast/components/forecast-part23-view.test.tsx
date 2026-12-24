import { forecastQuestionApiRequest } from '@/api-requests'
import CueCardListSection from '@/app/[locale]/(app)/forecast/_components/cue-card-list'
import { PART2_CATEGORY, PART_GROUP } from '@/constants'
import type { ForecastQuestionType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastPart23View } from './forecast-part23-view'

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
  forecastQuestionApiRequest: {
    getList: vi.fn(),
  },
}))

const mockCueCards: ForecastQuestionType[] = [
  {
    id: 'fq2',
    questionId: 'q2',
    part: 2,
    order: 1,
    category: PART2_CATEGORY.PERSON,
    content: 'Describe a person who inspired you',
    bulletPoints: ['Who this person is', 'How you know them'],
  } as ForecastQuestionType,
]

const mockPart3: ForecastQuestionType[] = [
  {
    id: 'fq3',
    questionId: 'q3',
    part: 3,
    order: 1,
    content: 'What qualities make a good role model?',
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

describe('ForecastPart23View & CueCardListSection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders cue cards, bullet points, and part 3 questions with practice links', async () => {
    vi.mocked(forecastQuestionApiRequest.getList).mockImplementation(
      (params) => {
        if (params.part === PART_GROUP.PART2) {
          return Promise.resolve({
            success: true,
            data: mockCueCards,
          } as never)
        }
        return Promise.resolve({
          success: true,
          data: mockPart3,
        } as never)
      },
    )

    renderWithQuery(
      <CueCardListSection forecastId='f1' forecastSlug='q1-2026' />,
    )

    await waitFor(() => {
      expect(
        screen.getAllByText('Describe a person who inspired you').length,
      ).toBeGreaterThan(0)
      expect(screen.getByText('Who this person is')).toBeInTheDocument()
      expect(
        screen.getByText('What qualities make a good role model?'),
      ).toBeInTheDocument()
    })

    const links = screen.getAllByRole('link')
    expect(links[0]).toHaveAttribute('href', '/forecast/q1-2026/practice/fq2')
    expect(links[1]).toHaveAttribute('href', '/forecast/q1-2026/practice/fq3')

    const searchInput = screen.getByPlaceholderText('Tìm Cue Card...')
    fireEvent.change(searchInput, { target: { value: 'person' } })
    expect(searchInput).toHaveValue('person')
    fireEvent.click(screen.getByLabelText('Xoá tìm kiếm'))
    expect(searchInput).toHaveValue('')
  })

  it('renders empty state when no cue cards exist', async () => {
    vi.mocked(forecastQuestionApiRequest.getList).mockResolvedValue({
      success: true,
      data: [],
    } as never)

    renderWithQuery(<ForecastPart23View forecastId='f1' />)

    await waitFor(() => {
      expect(
        screen.getByText('Chưa có Cue Card Part 2 nào.'),
      ).toBeInTheDocument()
      expect(
        screen.getByText('Chọn một Cue Card để xem gợi ý và câu hỏi Part 3.'),
      ).toBeInTheDocument()
    })
  })
})
