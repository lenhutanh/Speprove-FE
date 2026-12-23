import type {
  HistoryWeek,
  LearningPath,
  Progress,
} from '@/features/learning-path/learning-path.type'
import { mockActivePath } from '@/testing/fixtures/learning-path'
import { mockProgress, mockWeeks } from '@/testing/fixtures/progress'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import ProgressView from './progress-view'

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('@/hooks', () => ({
  useQueryParams: () => ({ createQueryString: () => '' }),
}))
vi.mock(
  '@/features/practice/components/attempt-detail/attempt-detail-tabs',
  () => ({
    AttemptDetailTabs: ({ detail }: { detail: { id: string } }) => (
      <p>Nhận xét của {detail.id}</p>
    ),
  }),
)

function openPage({
  progress = mockProgress,
  weeks = mockWeeks,
  path = mockActivePath,
}: {
  progress?: Progress
  weeks?: HistoryWeek[]
  path?: LearningPath
} = {}) {
  server.use(
    http.get('*/v1/learning-path/me', () =>
      HttpResponse.json({ success: true, data: path }),
    ),
    http.get('*/v1/learning-path/progress', () =>
      HttpResponse.json({ success: true, data: progress }),
    ),
    http.get('*/v1/learning-path/week', () =>
      HttpResponse.json({ success: true, data: weeks }),
    ),
    http.get('*/v1/attempt/:id', ({ params }) =>
      HttpResponse.json({ success: true, data: { id: params.id } }),
    ),
  )
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <ProgressView />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

const openDiary = async (options?: Parameters<typeof openPage>[0]) => {
  const user = openPage(options)
  await user.click(screen.getByRole('tab', { name: 'Nhật ký' }))
  return user
}

describe('figures', () => {
  it('[AC30] shows the growth, each criterion, the speech and the tests', async () => {
    openPage()

    expect(
      await screen.findByRole('heading', {
        name: 'Bạn nói trôi chảy hơn 0.8 band sau 3 tuần',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Tuần 3, tăng 0.8 từ tuần 1')).toBeInTheDocument()
    expect(screen.getByText('Tuần 3, giảm 0.2 từ tuần 1')).toBeInTheDocument()
    expect(screen.getByText('Tuần 3, bằng tuần 1')).toBeInTheDocument()
    expect(screen.getByText(/từ mỗi phút, tuần 1 là 96/)).toHaveTextContent(
      '112 từ mỗi phút, tuần 1 là 96',
    )
    expect(
      screen.getByRole('link', { name: /Bài đo trình độ, 21\/12\/2026/ }),
    ).toHaveAttribute('href', '/mock-test/placement-1')
  })

  it('[AC30] has the same figures as a table, with a dash for a week without data', async () => {
    const user = openPage()
    await user.click(
      await screen.findByRole('button', { name: 'Xem dạng bảng' }),
    )

    const row = (name: string) =>
      within(screen.getByRole('row', { name: new RegExp(name) }))
        .getAllByRole('cell')
        .map((cell) => cell.textContent)
    expect(row('Trôi chảy')).toEqual(['4.5', '–', '5.3', '5.2'])
    expect(row('Số từ mỗi phút')).toEqual(['96', '–', '112', '–'])
    expect(
      screen.getByRole('columnheader', { name: '10 câu gần nhất' }),
    ).toBeInTheDocument()
  })

  it('[AC30] says that there is too little data, without a zero', async () => {
    openPage({ progress: { tests: [], recent: null, weeks: [] } })

    expect(
      await screen.findByText('Chưa có điểm nào để xem'),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/Chưa đủ dữ liệu/)).toHaveLength(2)
    expect(
      screen.getByText('Bạn chưa làm bài kiểm tra nào.'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/^0/)).toBeNull()
  })
})

describe('diary', () => {
  it('[AC50] shows the weeks with done, started and missed sessions', async () => {
    const user = await openDiary()

    expect(
      await screen.findByRole('button', {
        name: 'Tuần 2, 28/12 đến 03/01 (1 trên 3 buổi, tập trung vào từ vựng)',
      }),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('button', { name: /Thứ Hai\s*Xong\s*2 việc, tốt nhất/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Thứ Tư\s*Dở dang\s*1 trên 2 việc/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('Không sao, tuần sau đi tiếp')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /^Tuần làm quen, 21\/12/ }),
    )
    expect(screen.getAllByText('Xong')).toHaveLength(2)
  })

  it('[AC50] opens the detail of an answer from its result', async () => {
    const user = await openDiary()

    await user.click(
      await screen.findByRole('button', { name: /Thứ Hai\s*Xong/ }),
    )
    await user.click(screen.getAllByRole('button', { name: 'Xem bài' })[0])

    const dialog = await screen.findByRole('dialog')
    expect(
      await within(dialog).findByText('Nhận xét của attempt-1'),
    ).toBeInTheDocument()
  })

  it('[AC50] says that the diary is still empty', async () => {
    await openDiary({ weeks: [] })
    expect(await screen.findByText('Nhật ký còn trống')).toBeInTheDocument()
  })
})
