import { ErrorCodes, FORECAST_STATUS, PART_GROUP } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  mockAdminCueCard,
  mockAdminForecast,
  mockAdminTopic,
} from '@/testing/fixtures/forecast'
import { mockTopics } from '@/testing/fixtures/question-bank'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastDetailView } from './forecast-detail-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(stubPointerApis)

const ALL = Object.values(PERMISSION.FORECAST)
const { id } = mockAdminForecast
const EMPTY = { topics: 0, cueCards: 0, emptyTopics: 0, emptyCueCards: 0 }
const DRAFT = { ...mockAdminForecast, status: FORECAST_STATUS.DRAFT }

const removed = vi.fn()
const useForecast = (data = mockAdminForecast, topics = [mockAdminTopic]) =>
  server.use(
    http.get('*/v1/forecast/:id', () =>
      HttpResponse.json({ success: true, data }),
    ),
    http.get('*/v1/forecast-topic', () =>
      HttpResponse.json({ success: true, data: topics }),
    ),
    http.get('*/v1/forecast-question', () =>
      HttpResponse.json({ success: true, data: [mockAdminCueCard] }),
    ),
    http.delete('*/v1/forecast-question/topic-links/:id', ({ params }) => {
      removed('topic', params.id)
      return HttpResponse.json({ success: true, data: { removedQuestions: 2 } })
    }),
    http.delete('*/v1/forecast-question/:id', ({ params }) => {
      removed('question', params.id)
      return HttpResponse.json({ success: true, data: { removedQuestions: 1 } })
    }),
  )

const renderDetail = () => {
  renderScreen(<ForecastDetailView forecastId={id} />)
  return userEvent.setup()
}

const askToRemove = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  await user.click(
    await screen.findByRole('button', { name: `Tùy chọn của ${name}` }),
  )
  await user.click(screen.getByRole('menuitem', { name: 'Gỡ khỏi bộ đề' }))
  return screen.findByRole('alertdialog')
}

describe('ForecastDetailView', () => {
  beforeEach(() => openAdminPage(ALL))

  it('shows the topics of the forecast, each a link to its questions', async () => {
    useForecast()
    renderDetail()

    expect(
      await screen.findByRole('heading', { name: 'Quý 1, 2027' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Người học đang dùng bộ đề này/),
    ).toBeInTheDocument()
    const link = await screen.findByRole('link', { name: 'Cooking' })
    expect(link).toHaveAttribute(
      'href',
      `/admin/forecasts/${id}/topics/${mockAdminTopic.id}`,
    )
    const row = within(link.closest('tr')!)
    expect(row.getByText('2 câu')).toBeInTheDocument()
    expect(row.getByText('Dễ')).toBeInTheDocument()
  })

  it('shows the cue cards on the other tab, which is in the address', async () => {
    useForecast()
    const user = renderDetail()
    await user.click(await screen.findByRole('tab', { name: 'Part 2 và 3' }))
    expect(adminPage.setQueryParams).toHaveBeenCalledWith({
      part: PART_GROUP.PART2,
      search: null,
      difficulty: null,
    })
  })

  it('opens on the cue cards when the address says so', async () => {
    openAdminPage(ALL, { part: PART_GROUP.PART2 })
    useForecast()
    renderDetail()

    expect(
      await screen.findByRole('link', { name: mockAdminCueCard.content }),
    ).toHaveAttribute(
      'href',
      `/admin/forecasts/${id}/cue-cards/${mockAdminCueCard.id}`,
    )
    expect(screen.getByText('Chưa có câu')).toBeInTheDocument()
  })

  it('says how many places are still empty', async () => {
    useForecast({
      ...mockAdminForecast,
      content: { topics: 4, cueCards: 2, emptyTopics: 2, emptyCueCards: 1 },
    })
    renderDetail()

    expect(
      await screen.findByText(
        'Còn 3 chỗ trống: 2 chủ đề chưa có câu hỏi và 1 cue card chưa có câu Part 3.',
      ),
    ).toBeInTheDocument()
  })

  it('cannot publish an empty forecast, and says how to fill it', async () => {
    useForecast({ ...DRAFT, content: EMPTY })
    const user = renderDetail()

    expect(
      await screen.findByRole('button', { name: 'Xuất bản' }),
    ).toBeDisabled()
    expect(screen.getByText('Bộ đề chưa có gì')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Nhập từ JSON' }))
    expect(
      await screen.findByRole('dialog', { name: /Nhập thêm vào/ }),
    ).toBeInTheDocument()
  })

  it('leaves the page after the draft is deleted', async () => {
    useForecast(DRAFT)
    server.use(
      http.delete('*/v1/forecast/:id', () =>
        HttpResponse.json({ success: true, data: null }),
      ),
    )
    const user = renderDetail()

    await user.click(
      await screen.findByRole('button', { name: 'Tùy chọn khác của bộ đề' }),
    )
    await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
    await user.click(screen.getByRole('button', { name: 'Xóa bộ đề' }))

    await waitFor(() =>
      expect(adminPage.replace).toHaveBeenCalledWith('/admin/forecasts'),
    )
  })

  it('takes a topic out of a published forecast after a clear warning', async () => {
    useForecast()
    const user = renderDetail()

    const dialog = await askToRemove(user, 'Cooking')
    expect(dialog).toHaveTextContent('Gỡ chủ đề Cooking khỏi Quý 1, 2027?')
    expect(dialog).toHaveTextContent('2 câu hỏi của chủ đề cũng rời bộ đề.')
    expect(dialog).toHaveTextContent('Nội dung vẫn còn trong kho')
    expect(dialog).toHaveTextContent('người học sẽ không thấy phần này nữa')
    expect(removed).not.toHaveBeenCalled()

    await user.click(
      within(dialog).getByRole('button', { name: 'Gỡ khỏi bộ đề' }),
    )
    await waitFor(() =>
      expect(removed).toHaveBeenCalledWith('topic', mockAdminTopic.id),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã gỡ khỏi bộ đề')
  })

  it('does not speak of learners when the forecast is a draft', async () => {
    useForecast(DRAFT, [{ ...mockAdminTopic, questionCount: 0 }])
    const user = renderDetail()

    const dialog = await askToRemove(user, 'Cooking')

    expect(dialog).not.toHaveTextContent('người học')
    expect(dialog).not.toHaveTextContent('cũng rời bộ đề')
  })

  it('takes a cue card out through its own link', async () => {
    openAdminPage(ALL, { part: PART_GROUP.PART2 })
    useForecast()
    const user = renderDetail()

    const dialog = await askToRemove(user, mockAdminCueCard.content)
    await user.click(
      within(dialog).getByRole('button', { name: 'Gỡ khỏi bộ đề' }),
    )

    await waitFor(() =>
      expect(removed).toHaveBeenCalledWith('question', mockAdminCueCard.id),
    )
  })

  it('explains that a published forecast keeps its last question', async () => {
    useForecast()
    server.use(
      http.delete('*/v1/forecast-question/topic-links/:id', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'Last content',
            errorCode: ErrorCodes.BUSINESS_RULE_VIOLATION,
          },
          { status: 422 },
        ),
      ),
    )
    const user = renderDetail()

    const dialog = await askToRemove(user, 'Cooking')
    await user.click(
      within(dialog).getByRole('button', { name: 'Gỡ khỏi bộ đề' }),
    )

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining('phải còn ít nhất một câu hỏi'),
      ),
    )
  })

  it('adds the topics that are picked from the bank', async () => {
    const sent = vi.fn()
    useForecast()
    server.use(
      http.get('*/v1/topic', ({ request }) => {
        expect(new URL(request.url).searchParams.get('status')).toBe('ACTIVE')
        return HttpResponse.json({ success: true, data: mockTopics })
      }),
      http.post('*/v1/forecast/:id/import-topics', async ({ request }) => {
        sent(await request.json())
        return HttpResponse.json({ success: true, data: null })
      }),
    )
    const user = renderDetail()

    await user.click(await screen.findByRole('button', { name: 'Thêm chủ đề' }))
    const dialog = within(await screen.findByRole('dialog'))
    await user.click(await dialog.findByText('Hometown'))
    await user.click(dialog.getByRole('button', { name: 'Thêm 1 chủ đề' }))

    await waitFor(() =>
      expect(sent).toHaveBeenCalledWith({ topics: [mockTopics[0].id] }),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã thêm 1 chủ đề')
  })

  it('shows a reader nothing to change', async () => {
    openAdminPage([PERMISSION.FORECAST.LIST])
    useForecast()
    const user = renderDetail()

    await user.click(
      await screen.findByRole('button', { name: 'Tùy chọn của Cooking' }),
    )
    expect(screen.getAllByRole('menuitem')).toHaveLength(1)
    await user.keyboard('{Escape}')
    for (const name of ['Thêm chủ đề', 'Sửa thông tin', 'Xuất bản']) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument()
    }
  })

  it('says that the forecast is gone', async () => {
    useForecast()
    server.use(
      http.get('*/v1/forecast/:id', () =>
        HttpResponse.json({ success: false }, { status: 404 }),
      ),
    )
    renderDetail()

    expect(
      await screen.findByText('Không tìm thấy bộ đề này'),
    ).toBeInTheDocument()
  })
})
