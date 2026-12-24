import type { MockTestResponseDto } from '@/features/practice/mock-test.type'
import messages from '@/messages/vi.json'
import {
  buildAnswer,
  buildSummary,
  mockAnswerDetail,
} from '@/testing/fixtures/attempt'
import { mockActivePath } from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'
import MockTestResult from './mock-test-result'

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: null }),
  useMediaQuery: () => true,
}))
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => false }))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('not found')
  },
}))

const answer = (order: number, part: number, band: number) =>
  buildAnswer(`a${order}`, {
    order,
    part,
    question: { content: `Question ${order + 1}?`, part, bulletPoints: [] },
    summary: buildSummary(band),
  })

const scoredTest = {
  id: 'mt-1',
  type: 'full_test',
  status: 'COMPLETED',
  currentQuestionIndex: 6,
  totalQuestions: 6,
  finishedAt: '2026-12-20T03:20:00.000Z',
  failures: [],
  result: {
    overall: 5.5,
    fluency: 5,
    lexical: 5.5,
    grammar: 5.5,
    pronunciation: 6,
    confidence: 1,
    estimated: false,
    byPart: [
      { part: 1, overall: 5.5 },
      { part: 2, overall: 5 },
    ],
  },
  items: [{ order: 4, part: 2, note: 'Da Lat, last summer' }],
  attempts: [
    answer(4, 2, 5),
    ...[0, 1, 2, 3].map((order) => answer(order, 1, 6)),
  ],
} as unknown as MockTestResponseDto

function openResult(changes: Partial<MockTestResponseDto> = {}) {
  server.use(
    http.get('*/v1/mock-test/mt-1', () =>
      HttpResponse.json({ success: true, data: { ...scoredTest, ...changes } }),
    ),
    http.get('*/v1/learning-path/me', () =>
      HttpResponse.json({ success: true, data: mockActivePath }),
    ),
    http.get('*/v1/attempt/:id', () =>
      HttpResponse.json({ success: true, data: mockAnswerDetail }),
    ),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale='vi' messages={messages}>
        <MockTestResult mockTestId='mt-1' />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  )
}

const partOf = (name: string) =>
  within(screen.getByRole('heading', { name }).closest('section')!)

describe('MockTestResult', () => {
  it('[AC16] shows the band, the distance to the goal, four criteria and the answers by part', async () => {
    openResult()

    expect(await screen.findByText('Band tổng cả bài thi')).toBeInTheDocument()
    expect(
      await screen.findByText('Còn 1.0 band nữa là tới mục tiêu 6.5'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Thi ngày 20\/12\/2026\..*không phải điểm IELTS/),
    ).toBeInTheDocument()
    for (const criterion of ['Từ vựng', 'Ngữ pháp', 'Phát âm']) {
      expect(screen.getByText(criterion)).toBeInTheDocument()
    }

    expect(partOf('Part 1').getAllByRole('listitem')).toHaveLength(3)
    await userEvent.click(
      partOf('Part 1').getByRole('button', { name: 'Xem 1 câu còn lại' }),
    )
    expect(partOf('Part 1').getAllByRole('listitem')).toHaveLength(4)
  })

  it('[AC15] shows the note of the cue card on a press', async () => {
    openResult()
    await screen.findByText('Band tổng cả bài thi')
    expect(screen.queryByText('Da Lat, last summer')).not.toBeInTheDocument()

    await userEvent.click(
      partOf('Part 2').getByRole('button', { name: 'Ghi chú lúc chuẩn bị' }),
    )

    expect(screen.getByText('Da Lat, last summer')).toBeInTheDocument()
  })

  it('opens an answer with its marks', async () => {
    openResult()

    await userEvent.click(
      await screen.findByRole('button', { name: /Question 5\?/ }),
    )

    expect(
      await screen.findByRole('dialog', { name: 'Question 5?' }),
    ).toHaveTextContent('Bạn đã nói')
  })

  it('[practice AC19] says why a test failed, for which answer, and that it was paid back', async () => {
    openResult({
      status: 'FAILED',
      result: undefined,
      failures: [{ attemptId: 'a1', stage: 'ASR', code: 'PROVIDER_TIMEOUT' }],
      refundedAt: '2026-12-20T03:25:00.000Z',
    })

    expect(
      await screen.findByText('Cả bài thi gặp lỗi khi chấm'),
    ).toBeInTheDocument()
    expect(screen.getByText(/Câu 2:/)).toHaveTextContent('phản hồi quá chậm')
    expect(
      screen.getByText('Credit của bạn đã về lại tài khoản.'),
    ).toBeInTheDocument()
  })

  it.each([
    ['PROCESSING', 'Đang chấm bài của bạn', null],
    ['IN_PROGRESS', 'Bài thi còn dở', '/mock-test/mt-1'],
  ] as const)(
    'explains a test that is %s',
    async (status, title, continueHref) => {
      openResult({ status, result: undefined, currentQuestionIndex: 3 })

      expect(await screen.findByText(title)).toBeInTheDocument()
      const link = screen.queryByRole('link', { name: 'Làm tiếp' })
      if (continueHref) expect(link).toHaveAttribute('href', continueHref)
      else expect(link).not.toBeInTheDocument()
    },
  )
})
