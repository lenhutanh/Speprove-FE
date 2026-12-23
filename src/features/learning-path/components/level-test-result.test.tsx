import type { LearningPath } from '@/features/learning-path/learning-path.type'
import type { MockTestResponseDto } from '@/features/practice/mock-test.type'
import { mockActivePath } from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import LevelTestResult from './level-test-result'

const navigate = vi.fn()

vi.mock('@/hooks', () => ({
  useNavigate: () => navigate,
  useMediaQuery: () => true,
}))
vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

const answers = (...words: string[]) =>
  words.map((transcriptPreview, index) => ({
    id: `a${index}`,
    summary: { transcriptPreview },
  })) as MockTestResponseDto['attempts']

const session = {
  id: 'm1',
  type: 'placement',
  status: 'COMPLETED',
  totalQuestions: 6,
  result: {
    overall: 5,
    average: 5.1,
    fluency: 4.5,
    lexical: 5.5,
    grammar: 5,
    pronunciation: 5.5,
  },
  attempts: answers('I do', 'Yes', 'My home', '', 'Well', 'People'),
} as MockTestResponseDto

function openResult(
  changes: Partial<MockTestResponseDto> = {},
  path: Partial<LearningPath> = {},
) {
  server.use(
    http.get('*/v1/learning-path/me', () =>
      HttpResponse.json({
        success: true,
        data: { ...mockActivePath, ...path },
      }),
    ),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LevelTestResult session={{ ...session, ...changes }} kind='placement' />
    </QueryClientProvider>,
  )
}

describe('LevelTestResult', () => {
  it('[AC11] shows the range, the distance, the criteria and that it is an estimate', async () => {
    openResult()

    expect(
      screen.getByRole('heading', { name: 'Bạn đang ở khoảng 5.0–5.5' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Còn 1.5 band nữa là tới mục tiêu 6.5 của bạn.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('list', { name: 'Các mốc tới mục tiêu' }),
    ).toBeInTheDocument()

    const cards = screen
      .getAllByText(/^(Trôi chảy và mạch lạc|Từ vựng|Ngữ pháp|Phát âm)$/)
      .map((label) => label.closest('li')!)
    expect(cards.map((card) => card.textContent)).toEqual([
      'Trôi chảy và mạch lạc4.5Cần luyện trước',
      'Từ vựng5.5Điểm mạnh',
      'Ngữ pháp5.0',
      'Phát âm5.5Điểm mạnh',
    ])
    expect(
      screen.getByText(/ước lượng của AI từ 6 câu trả lời/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Xem lộ trình của mình' }),
    ).toHaveAttribute('href', '/learning-path')
  })

  it('[AC11] says so when the target is already reached', async () => {
    openResult({ result: { ...session.result!, overall: 6.5, average: 6.4 } })

    expect(
      screen.getByRole('heading', { name: 'Bạn đang ở khoảng 6.0–6.5' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Bạn đang ở mức mục tiêu 6.5 rồi.'),
    ).toBeInTheDocument()
  })

  it('[AC9] offers a failed test again for free, without a word about a refund', async () => {
    server.use(
      http.post('*/v1/learning-path/test', () =>
        HttpResponse.json({ success: true, data: { mockTestId: 'm2' } }),
      ),
    )
    openResult(
      { status: 'FAILED', result: undefined },
      { test: { kind: 'placement', state: 'FAILED', mockTestId: 'm1' } },
    )

    expect(
      screen.getByRole('heading', { name: 'Bài đo trình độ gặp lỗi khi chấm' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/hoàn/)).toBeNull()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Làm lại miễn phí' }),
    )
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/mock-test/m2'))
  })

  it('[AC10] shows no level when half of the answers have no words', () => {
    openResult({ attempts: answers('I do', '', '', '', 'Well', 'People') })

    expect(
      screen.getByRole('heading', {
        name: 'Mình chưa nghe được tiếng của bạn',
      }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Bốn tiêu chí của bạn')).toBeNull()
  })

  it('waits for the score, and continues a test that is not finished', () => {
    openResult({ status: 'PROCESSING', result: undefined })
    expect(
      screen.getByRole('heading', { name: 'Đang chấm bài của bạn' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Làm tiếp' })).toBeNull()

    openResult({ status: 'IN_PROGRESS', result: undefined })
    expect(screen.getByRole('link', { name: 'Làm tiếp' })).toHaveAttribute(
      'href',
      '/mock-test/m1',
    )
  })
})
