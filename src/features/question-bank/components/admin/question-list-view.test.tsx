import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  mockCueCard,
  mockPart1Question,
  mockPart3Question,
  mockTopics,
} from '@/testing/fixtures/question-bank'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { QuestionListView } from './question-list-view'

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

const ALL = [
  ...Object.values(PERMISSION.QUESTION),
  PERMISSION.TOPIC.LIST,
  PERMISSION.VOCABULARY.LIST,
]
const WITHOUT_WORDS = [
  ...Object.values(PERMISSION.QUESTION),
  PERMISSION.TOPIC.LIST,
]
const topicId = mockTopics[0].id
const draft = { ...mockPart1Question, status: CONTENT_STATUS.DRAFT }

const requests: Record<string, string>[] = []
const useQuestions = (data = [mockPart1Question]) =>
  server.use(
    http.get('*/v1/question', ({ request }) => {
      requests.push(Object.fromEntries(new URL(request.url).searchParams))
      return HttpResponse.json({ success: true, data })
    }),
    http.get('*/v1/topic', () =>
      HttpResponse.json({ success: true, data: mockTopics }),
    ),
    http.get('*/v1/topic/:id', () =>
      HttpResponse.json({ success: true, data: mockTopics[0] }),
    ),
    http.get('*/v1/vocabulary/counts', () =>
      HttpResponse.json({
        success: true,
        data: data.map(({ id }) => ({ questionId: id, count: 9 })),
      }),
    ),
  )

const headers = () =>
  screen.getAllByRole('columnheader').map((header) => header.textContent)

const openMenu = async (
  user: ReturnType<typeof userEvent.setup>,
  content: string,
) =>
  user.click(
    await screen.findByRole('button', { name: `Tùy chọn của ${content}` }),
  )

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

describe('QuestionListView', () => {
  beforeEach(() => {
    requests.length = 0
    openAdminPage(ALL)
  })

  it.each([
    [
      1,
      mockPart1Question,
      ['Câu hỏi', 'Chủ đề', 'Từ vựng', 'Trạng thái', 'Thao tác'],
    ],
    [
      2,
      mockCueCard,
      [
        'Cue card',
        'Chủ đề lớn',
        'Loại',
        'Độ khó',
        'Từ vựng',
        'Trạng thái',
        'Thao tác',
      ],
    ],
    [
      3,
      mockPart3Question,
      ['Câu hỏi', 'Thuộc cue card', 'Từ vựng', 'Trạng thái', 'Thao tác'],
    ],
  ])('shows the columns of Part %i', async (part, question, columns) => {
    openAdminPage(ALL, part === 1 ? {} : { part: String(part) })
    useQuestions([question])
    renderScreen(<QuestionListView />)

    await screen.findByText(question.content)
    expect(headers()).toEqual(columns)
    expect(screen.getByRole('tab', { name: `Part ${part}` })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(requests.at(-1)).toEqual({ part: String(part), limit: '12' })
  })

  it('[AC10, AC14] counts the words and links to them', async () => {
    useQuestions()
    renderScreen(<QuestionListView />)

    expect(await screen.findByText('9')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: mockPart1Question.content }),
    ).toHaveAttribute(
      'href',
      `/admin/questions/${mockPart1Question.id}/vocabularies`,
    )
  })

  it('has no word column, and no link to words, without the permission', async () => {
    openAdminPage(WITHOUT_WORDS)
    useQuestions()
    renderScreen(<QuestionListView />)

    await screen.findByText(mockPart1Question.content)
    expect(headers()).not.toContain('Từ vựng')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('opens the page of a cue card', async () => {
    openAdminPage(WITHOUT_WORDS, { part: '2' })
    useQuestions([mockCueCard])
    renderScreen(<QuestionListView />)
    const user = userEvent.setup()

    expect(
      await screen.findByRole('link', { name: mockCueCard.content }),
    ).toHaveAttribute('href', `/admin/questions/${mockCueCard.id}`)
    await openMenu(user, mockCueCard.content)
    await user.click(screen.getByRole('menuitem', { name: 'Xem câu Part 3' }))
    expect(adminPage.push).toHaveBeenCalledWith(
      `/admin/questions/${mockCueCard.id}`,
    )
  })

  it.each([
    [
      'every filter of Part 2',
      {
        part: '2',
        search: ' place ',
        status: 'ACTIVE',
        category: 'PLACE',
        difficulty: 'HARD',
        themeId: 'none',
        page: '2',
      },
      {
        part: '2',
        search: 'place',
        status: 'ACTIVE',
        category: 'PLACE',
        difficulty: 'HARD',
        themeId: 'none',
        page: '2',
      },
    ],
    ['the topic on Part 1', { topicId }, { part: '1', topicId }],
    ['no topic on Part 3', { part: '3', topicId }, { part: '3' }],
    ['no theme on Part 1', { themeId: 'none' }, { part: '1' }],
    ['no category on Part 1', { category: 'PLACE' }, { part: '1' }],
    [
      'nothing it does not know',
      { part: '9', topicId: 'not-an-id', status: 'X' },
      { part: '1' },
    ],
  ])('asks the backend for %s', async (_, params, expected) => {
    openAdminPage(ALL, params as Record<string, string>)
    useQuestions()
    renderScreen(<QuestionListView />)

    await screen.findByText(mockPart1Question.content)
    expect(requests.at(-1)).toEqual({ ...expected, limit: '12' })
  })

  it('writes the part to the address and drops the filters of the other part', async () => {
    useQuestions()
    renderScreen(<QuestionListView />)

    await userEvent.click(await screen.findByRole('tab', { name: 'Part 3' }))

    expect(adminPage.setQueryParams).toHaveBeenCalledWith({
      part: 3,
      category: null,
      difficulty: null,
      themeId: null,
      topicId: null,
    })
  })

  it('filters by a topic that is searched for, and clears it again', async () => {
    useQuestions()
    const { unmount } = renderScreen(<QuestionListView />)
    const user = userEvent.setup()
    await user.click(await screen.findByPlaceholderText('Mọi chủ đề'))
    await user.click(await screen.findByText('Music'))
    expect(adminPage.setQueryParams).toHaveBeenCalledWith(
      { topicId: mockTopics[1].id },
      { replace: true },
    )
    unmount()

    openAdminPage(ALL, { topicId })
    renderScreen(<QuestionListView />)
    await waitFor(() =>
      expect(screen.getByPlaceholderText('Mọi chủ đề')).toHaveValue('Hometown'),
    )
    await user.click(screen.getByRole('button', { name: 'Bỏ lọc chủ đề' }))
    expect(adminPage.setQueryParams).toHaveBeenCalledWith(
      { topicId: null },
      { replace: true },
    )
  })

  it('has no topic filter for an account that may not list topics', async () => {
    openAdminPage(Object.values(PERMISSION.QUESTION))
    useQuestions()
    renderScreen(<QuestionListView />)

    await screen.findByText(mockPart1Question.content)
    expect(screen.queryByPlaceholderText('Mọi chủ đề')).not.toBeInTheDocument()
  })

  it.each([
    ['an active', mockPart1Question, ['Sửa', 'Xem từ vựng', 'Tạm dừng']],
    ['a paused', mockPart3Question, ['Sửa', 'Xem từ vựng', 'Kích hoạt']],
    ['a draft', draft, ['Sửa', 'Xem từ vựng', 'Kích hoạt', 'Xóa bản nháp']],
  ])('offers what fits %s question', async (_, question, labels) => {
    useQuestions([question])
    renderScreen(<QuestionListView />)

    await openMenu(userEvent.setup(), question.content)

    expect(menuLabels()).toEqual(labels)
  })

  it('pauses a question only after the admin confirms', async () => {
    const sent = vi.fn()
    useQuestions()
    server.use(
      http.put('*/v1/question/:id/status', async ({ request, params }) => {
        sent(params.id, await request.json())
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderScreen(<QuestionListView />)
    const user = userEvent.setup()

    await openMenu(user, mockPart1Question.content)
    await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(within(dialog).getByText(/bài thi thử/)).toBeInTheDocument()
    expect(sent).not.toHaveBeenCalled()
    await user.click(within(dialog).getByRole('button', { name: 'Tạm dừng' }))

    await waitFor(() =>
      expect(sent).toHaveBeenCalledWith(mockPart1Question.id, {
        status: 'INACTIVE',
      }),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã tạm dừng câu hỏi')
  })

  it('deletes a draft only after the admin confirms', async () => {
    const sent = vi.fn()
    useQuestions([draft])
    server.use(
      http.delete('*/v1/question/:id', ({ params }) => {
        sent(params.id)
        return HttpResponse.json({ success: true, data: null })
      }),
    )
    renderScreen(<QuestionListView />)
    const user = userEvent.setup()

    await openMenu(user, draft.content)
    await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
    expect(sent).not.toHaveBeenCalled()
    await user.click(await screen.findByRole('button', { name: 'Xóa câu hỏi' }))

    await waitFor(() => expect(sent).toHaveBeenCalledWith(draft.id))
  })

  it('opens the add dialog on the part of the tab', async () => {
    openAdminPage(ALL, { part: '2' })
    useQuestions([mockCueCard])
    renderScreen(<QuestionListView />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thêm câu hỏi' }),
    )

    expect(
      await screen.findByLabelText('Đề bài cue card Part 2'),
    ).toBeInTheDocument()
  })
})
