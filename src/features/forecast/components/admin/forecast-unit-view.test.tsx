import { PART_GROUP } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  buildQuestion,
  mockAdminCueCard,
  mockAdminForecast,
  mockAdminTopic,
  mockPart3,
} from '@/testing/fixtures/forecast'
import {
  mockPart1Question,
  mockPart3Question,
} from '@/testing/fixtures/question-bank'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ForecastCueCardView, ForecastTopicView } from './forecast-unit-view'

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

const ALL = [...Object.values(PERMISSION.FORECAST), PERMISSION.VOCABULARY.LIST]
const forecastId = mockAdminForecast.id
const used = buildQuestion('Do you enjoy cooking?', {
  questionId: mockPart1Question.id,
})
const free = { ...mockPart1Question, id: 'c'.repeat(24), content: 'Who cooks?' }

const requests: Record<string, string>[] = []
const sent = vi.fn()
const useUnit = (questions = [used], bank = [mockPart1Question, free]) =>
  server.use(
    http.get('*/v1/forecast/:id', () =>
      HttpResponse.json({ success: true, data: mockAdminForecast }),
    ),
    http.get('*/v1/forecast-topic/:id', () =>
      HttpResponse.json({ success: true, data: mockAdminTopic }),
    ),
    http.get('*/v1/forecast-question/:id', () =>
      HttpResponse.json({ success: true, data: mockAdminCueCard }),
    ),
    http.get('*/v1/forecast-question', ({ request }) => {
      requests.push(Object.fromEntries(new URL(request.url).searchParams))
      return HttpResponse.json({ success: true, data: questions })
    }),
    http.get('*/v1/question', () =>
      HttpResponse.json({
        success: true,
        data: bank,
        meta: { total: 5, totalPages: 1 },
      }),
    ),
    http.get('*/v1/vocabulary/counts', () =>
      HttpResponse.json({
        success: true,
        data: [{ questionId: mockPart1Question.id, count: 8 }],
      }),
    ),
    http.post('*/v1/forecast-question/import', async ({ request }) => {
      sent(await request.json())
      return HttpResponse.json({ success: true, data: null })
    }),
    http.delete('*/v1/forecast-question/:id', ({ params }) => {
      sent(decodeURIComponent(String(params.id)))
      return HttpResponse.json({ success: true, data: { removedQuestions: 1 } })
    }),
  )

beforeEach(() => {
  requests.length = 0
  openAdminPage(ALL)
})

describe('ForecastTopicView', () => {
  it('shows the questions that this forecast uses of the topic', async () => {
    useUnit()
    renderScreen(
      <ForecastTopicView forecastId={forecastId} linkId={mockAdminTopic.id} />,
    )

    expect(
      await screen.findByText(
        'Chủ đề Part 1 trong Quý 1, 2027. Dùng 1 trên 5 câu của kho.',
      ),
    ).toBeInTheDocument()
    const row = screen.getByText(used.content).closest('tr')!
    expect(await within(row).findByText('8')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Quý 1, 2027' })).toHaveAttribute(
      'href',
      `/admin/forecasts/${forecastId}`,
    )
    expect(requests[0]).toMatchObject({
      forecastId,
      part: '1',
      forecastTopicId: mockAdminTopic.id,
    })
  })

  it('adds questions of the topic, and not the ones that are in already', async () => {
    useUnit()
    renderScreen(
      <ForecastTopicView forecastId={forecastId} linkId={mockAdminTopic.id} />,
    )
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Thêm câu hỏi' }),
    )
    const dialog = within(
      await screen.findByRole('dialog', { name: 'Thêm câu hỏi về Cooking' }),
    )
    expect(await dialog.findByText('Đã có trong bộ đề')).toBeInTheDocument()
    await user.click(dialog.getByText(free.content))
    await user.click(dialog.getByRole('button', { name: 'Thêm 1 câu' }))

    await waitFor(() =>
      expect(sent).toHaveBeenCalledWith({
        forecastId,
        part: 1,
        questionIds: [free.id],
        forecastTopicId: mockAdminTopic.id,
      }),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã thêm 1 câu')
  })

  it('takes a question out after the admin confirms', async () => {
    useUnit()
    renderScreen(
      <ForecastTopicView forecastId={forecastId} linkId={mockAdminTopic.id} />,
    )
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', {
        name: `Gỡ “${used.content}” khỏi bộ đề`,
      }),
    )
    expect(sent).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Gỡ khỏi bộ đề' }))

    await waitFor(() => expect(sent).toHaveBeenCalledWith(used.id))
  })

  it('shows a reader neither the add nor the remove button', async () => {
    openAdminPage([PERMISSION.FORECAST.LIST])
    useUnit()
    renderScreen(
      <ForecastTopicView forecastId={forecastId} linkId={mockAdminTopic.id} />,
    )

    await screen.findByText(used.content)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('ForecastCueCardView', () => {
  it('shows the Part 3 questions that go with the card, and goes back to its tab', async () => {
    useUnit(mockPart3, [mockPart3Question])
    renderScreen(
      <ForecastCueCardView
        forecastId={forecastId}
        linkId={mockAdminCueCard.id}
      />,
    )

    expect(await screen.findByText(mockPart3[0].content)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: mockAdminCueCard.content }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('link', { name: 'Quý 1, 2027' }),
    ).toHaveAttribute(
      'href',
      `/admin/forecasts/${forecastId}?part=${PART_GROUP.PART2}`,
    )
    expect(requests[0]).toMatchObject({
      part: '3',
      parentId: mockAdminCueCard.questionId,
    })
  })

  it('treats a question that is no cue card as missing', async () => {
    useUnit()
    server.use(
      http.get('*/v1/forecast-question/:id', () =>
        HttpResponse.json({ success: true, data: used }),
      ),
    )
    renderScreen(<ForecastCueCardView forecastId={forecastId} linkId='x' />)

    expect(
      await screen.findByText('Không tìm thấy cue card này'),
    ).toBeInTheDocument()
  })
})
