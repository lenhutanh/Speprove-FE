import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockPart1Question, mockTopics } from '@/testing/fixtures/question-bank'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { TopicDetailView } from './topic-detail-view'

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

const [topic] = mockTopics
const requests: Record<string, string>[] = []

/** A topic with 4 questions, `drafts` of them drafts. */
const useTopic = (data = topic, drafts = 0) =>
  server.use(
    http.get('*/v1/topic/:id', () =>
      HttpResponse.json({ success: true, data }),
    ),
    http.get('*/v1/question', ({ request }) => {
      const params = Object.fromEntries(new URL(request.url).searchParams)
      requests.push(params)
      return HttpResponse.json({
        success: true,
        data: [mockPart1Question],
        meta: {
          total: params.status === CONTENT_STATUS.DRAFT ? drafts : 4,
          totalPages: 1,
        },
      })
    }),
  )

describe('TopicDetailView', () => {
  beforeEach(() => {
    requests.length = 0
    openAdminPage(Object.values(PERMISSION.QUESTION))
  })

  it('shows the topic and only its own Part 1 questions', async () => {
    openAdminPage(Object.values(PERMISSION.QUESTION), {
      part: '2',
      topicId: 'b'.repeat(24),
      search: 'home',
    })
    useTopic()
    renderScreen(<TopicDetailView topicId={topic.id} />)

    expect(
      await screen.findByRole('heading', { name: 'Hometown' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Chủ đề Part 1, mức dễ, 4 câu hỏi.'),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(mockPart1Question.content),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Mọi chủ đề' })).toHaveAttribute(
      'href',
      '/admin/topics',
    )
    expect(
      screen.queryByRole('columnheader', { name: 'Chủ đề' }),
    ).not.toBeInTheDocument()
    expect(requests).toContainEqual({
      part: '1',
      topicId: topic.id,
      search: 'home',
      limit: '12',
    })
  })

  it('adds a question to this topic without asking for the topic', async () => {
    useTopic()
    renderScreen(<TopicDetailView topicId={topic.id} />)
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Thêm câu hỏi' }),
    )

    const field = within(await screen.findByRole('dialog')).getByRole(
      'combobox',
      { name: 'Thuộc chủ đề' },
    )
    expect(field).toHaveValue('Hometown')
    expect(field).toBeDisabled()
  })

  it('takes no question while the topic is a draft', async () => {
    useTopic({ ...topic, status: CONTENT_STATUS.DRAFT })
    renderScreen(<TopicDetailView topicId={topic.id} />)

    expect(
      await screen.findByRole('button', { name: 'Thêm câu hỏi' }),
    ).toBeDisabled()
    expect(
      screen.getByText(/Kích hoạt chủ đề trước khi thêm câu hỏi/),
    ).toBeInTheDocument()
  })

  it('activates every draft at once after the admin confirms', async () => {
    const sent = vi.fn()
    useTopic(topic, 3)
    server.use(
      http.put('*/v1/question/activate-drafts', async ({ request }) => {
        sent(await request.json())
        return HttpResponse.json({ success: true, data: { activated: 3 } })
      }),
    )
    renderScreen(<TopicDetailView topicId={topic.id} />)
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Kích hoạt 3 bản nháp' }),
    )
    expect(sent).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Kích hoạt cả 3' }))

    await waitFor(() =>
      expect(sent).toHaveBeenCalledWith({ part: 1, topicId: topic.id }),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã kích hoạt 3 câu hỏi')
  })

  it('shows no button for drafts when there are none', async () => {
    useTopic()
    renderScreen(<TopicDetailView topicId={topic.id} />)

    await screen.findByText(mockPart1Question.content)
    expect(
      screen.queryByRole('button', { name: /bản nháp/ }),
    ).not.toBeInTheDocument()
  })

  it('says that the topic is gone', async () => {
    useTopic()
    server.use(
      http.get('*/v1/topic/:id', () =>
        HttpResponse.json({ success: false }, { status: 404 }),
      ),
    )
    renderScreen(<TopicDetailView topicId={topic.id} />)

    expect(
      await screen.findByText('Không tìm thấy chủ đề này'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})
