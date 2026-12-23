import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import {
  mockCueCard,
  mockPart1Question,
  mockPart3Question,
  mockQuestions,
  mockTopics,
} from '@/testing/fixtures/question-bank'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { QuestionListView } from './question-list-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()
const push = vi.fn()

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission?: string | readonly string[]) =>
      !permission || permissions.has(String(permission)),
  }),
  useQueryParams: () => ({
    paramsObj: urlParams,
    setQueryParams,
    createQueryString: () => '',
  }),
  useDebounce: (value: unknown) => value,
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.hasPointerCapture = vi.fn()
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
})

const requests: URLSearchParams[] = []
const useQuestions = (data = mockQuestions) =>
  server.use(
    http.get('*/v1/question', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      return HttpResponse.json({ success: true, data })
    }),
    http.get('*/v1/topic', () =>
      HttpResponse.json({ success: true, data: mockTopics }),
    ),
  )

function renderView(props: React.ComponentProps<typeof QuestionListView> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <QuestionListView {...props} />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

async function openMenuOf(
  user: ReturnType<typeof userEvent.setup>,
  content: string,
) {
  await screen.findAllByText(content)
  const row = screen
    .getAllByRole('row')
    .find(
      (candidate) =>
        candidate.querySelectorAll('td')[1]?.textContent === content,
    )
  await user.click(
    within(row as HTMLElement).getByRole('button', { name: 'Thao tác' }),
  )
}

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

describe('QuestionListView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    requests.length = 0
    urlParams = {}
    push.mockReset()
    permissions.add(PERMISSION.QUESTION.CREATE)
    permissions.add(PERMISSION.QUESTION.UPDATE)
    permissions.add(PERMISSION.QUESTION.DELETE)
    permissions.add(PERMISSION.QUESTION.LIST)
    permissions.add(PERMISSION.TOPIC.LIST)
  })

  it('opens on Part 1 with its columns when the URL has no part', async () => {
    useQuestions([mockPart1Question])
    renderView()

    await screen.findByText(mockPart1Question.content)
    expect(
      screen.getAllByRole('columnheader').map((h) => h.textContent),
    ).toEqual(['#', 'Nội dung', 'Chủ đề', 'Trạng thái', 'Thao tác'])
    expect(screen.getByRole('tab', { name: 'Part 1' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      screen.queryByRole('tab', { name: 'Tất cả' }),
    ).not.toBeInTheDocument()
    expect(requests.at(-1)?.get('part')).toBe('1')
    expect(
      within(screen.getAllByRole('row')[1]).getByText('Hometown'),
    ).toBeInTheDocument()
  })

  it('shows the columns of the part that is chosen', async () => {
    urlParams = { part: '2' }
    useQuestions([mockCueCard])
    const second = renderView()
    await screen.findByText(mockCueCard.content)
    expect(
      screen.getAllByRole('columnheader').map((h) => h.textContent),
    ).toEqual([
      '#',
      'Cue card',
      'Nhóm',
      'Độ khó',
      'Gợi ý',
      'Trạng thái',
      'Thao tác',
    ])
    expect(
      within(screen.getAllByRole('row')[1]).getByText('2'),
    ).toBeInTheDocument()
    second.unmount()

    urlParams = { part: '3' }
    useQuestions([mockPart3Question])
    renderView()
    await screen.findByText(mockPart3Question.content)
    expect(
      screen.getAllByRole('columnheader').map((h) => h.textContent),
    ).toEqual(['#', 'Nội dung', 'Cue card', 'Trạng thái', 'Thao tác'])
  })

  it('asks the backend for every filter that is in the URL', async () => {
    urlParams = {
      part: '2',
      search: ' place ',
      status: 'ACTIVE',
      category: 'PLACE',
      difficulty: 'HARD',
      page: '2',
    }
    useQuestions([])
    renderView()

    await screen.findByText('Không có câu hỏi phù hợp')
    expect(Object.fromEntries(requests.at(-1)!.entries())).toEqual({
      part: '2',
      search: 'place',
      status: 'ACTIVE',
      category: 'PLACE',
      difficulty: 'HARD',
      page: '2',
      limit: '12',
    })
  })

  it('sends the topic only on Part 1, and no cue card on any tab', async () => {
    const id = 'a'.repeat(24)
    urlParams = { part: '1', topicId: id, parentId: id }
    useQuestions([])
    const first = renderView()
    await screen.findByText('Không có câu hỏi phù hợp')
    expect(Object.fromEntries(requests.at(-1)!.entries())).toEqual({
      part: '1',
      topicId: id,
      limit: '12',
    })
    first.unmount()

    urlParams = { part: '3', topicId: id, parentId: id }
    renderView()
    await waitFor(() =>
      expect(Object.fromEntries(requests.at(-1)!.entries())).toEqual({
        part: '3',
        limit: '12',
      }),
    )
  })

  it('ignores an id, a part, a status and a category that are not valid', async () => {
    urlParams = {
      part: '9',
      topicId: 'not-an-id',
      parentId: '123',
      status: 'X',
      category: 'Y',
    }
    useQuestions([])
    renderView()

    await screen.findByText('Chưa có câu hỏi nào')
    expect(Object.fromEntries(requests.at(-1)!.entries())).toEqual({
      part: '1',
      limit: '12',
    })
  })

  it('sends a category only for Part 2 or for all parts', async () => {
    urlParams = { part: '1', category: 'PLACE' }
    useQuestions([])
    renderView()

    await screen.findByText('Chưa có câu hỏi nào')
    expect(requests.at(-1)?.has('category')).toBe(false)
  })

  it('writes the part to the URL and clears the filters of the other part', async () => {
    useQuestions()
    renderView()
    const user = userEvent.setup()

    await user.click(await screen.findByRole('tab', { name: 'Part 3' }))

    expect(setQueryParams).toHaveBeenCalledWith({
      part: 3,
      category: null,
      difficulty: null,
      topicId: null,
    })
  })

  it('keeps the topic filter in view with the chosen topic, and its × clears it', async () => {
    urlParams = { part: '1', topicId: mockTopics[0].id }
    useQuestions([mockPart1Question])
    renderView()
    const user = userEvent.setup()

    await screen.findByText(mockPart1Question.content)
    const [filter] = screen.getAllByRole('combobox')
    expect(filter).toHaveValue('Hometown')
    await user.click(screen.getByRole('button', { name: 'Bỏ lọc chủ đề' }))

    expect(setQueryParams).toHaveBeenCalledWith(
      { topicId: null },
      { replace: true },
    )
  })

  it('shows no × on the topic filter while no topic is chosen', async () => {
    useQuestions()
    renderView()

    await screen.findByText(mockPart1Question.content)
    expect(
      screen.queryByRole('button', { name: 'Bỏ lọc chủ đề' }),
    ).not.toBeInTheDocument()
  })

  it('hides the topic filter when the admin cannot list topics', async () => {
    permissions.delete(PERMISSION.TOPIC.LIST)
    useQuestions()
    renderView()

    await screen.findByText(mockPart1Question.content)
    expect(
      screen.queryByRole('combobox', { name: /Chủ đề/ }),
    ).not.toBeInTheDocument()
  })

  it('filters by a topic picked from the server search', async () => {
    useQuestions()
    renderView()
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('combobox', { name: 'Tìm chủ đề' }),
    )
    await user.click(await screen.findByText('Music'))

    expect(setQueryParams).toHaveBeenCalledWith(
      { topicId: mockTopics[1].id },
      { replace: true },
    )
  })

  it('offers the Part 3 actions on a cue card only', async () => {
    useQuestions()
    renderView()
    const user = userEvent.setup()

    await openMenuOf(user, mockCueCard.content)
    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Tạm dừng', 'Xem câu Part 3'])
    await user.keyboard('{Escape}')

    await openMenuOf(user, mockPart1Question.content)
    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Tạm dừng'])
    await user.keyboard('{Escape}')

    await openMenuOf(user, mockPart3Question.content)
    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Kích hoạt'])
  })

  it('shows a reader no add button and no row menu', async () => {
    permissions.clear()
    permissions.add(PERMISSION.QUESTION.LIST)
    useQuestions()
    renderView()

    await screen.findByText(mockPart1Question.content)
    expect(
      screen.queryByRole('button', { name: /Thêm câu hỏi/ }),
    ).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Thao tác' })).toHaveLength(1)
  })

  it('goes to the page of a cue card', async () => {
    useQuestions()
    renderView()
    const user = userEvent.setup()

    await openMenuOf(user, mockCueCard.content)
    await user.click(screen.getByRole('menuitem', { name: 'Xem câu Part 3' }))

    expect(push).toHaveBeenCalledWith(`/admin/questions/${mockCueCard.id}`)
  })

  it('asks before it turns a question off and then sends the status', async () => {
    const statusCalls = vi.fn()
    useQuestions()
    server.use(
      http.put('*/v1/question/:id/status', async ({ request, params }) => {
        statusCalls(params.id, await request.json())
        return HttpResponse.json({ success: true, message: 'Đã tắt', data: {} })
      }),
    )
    renderView()
    const user = userEvent.setup()

    await openMenuOf(user, mockPart1Question.content)
    await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(within(dialog).getByText(/bài thi thử/)).toBeInTheDocument()
    expect(statusCalls).not.toHaveBeenCalled()
    await user.click(within(dialog).getByRole('button', { name: 'Tạm dừng' }))

    await waitFor(() =>
      expect(statusCalls).toHaveBeenCalledWith(mockPart1Question.id, {
        status: 'INACTIVE',
      }),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã tắt')
  })

  it('offers Kích hoạt and Xóa bản nháp on a draft, and Tạm dừng only on an active question', async () => {
    useQuestions([
      { ...mockPart1Question, status: CONTENT_STATUS.DRAFT },
      { ...mockCueCard, status: CONTENT_STATUS.ACTIVE },
    ])
    renderView()
    const user = userEvent.setup()

    await openMenuOf(user, mockPart1Question.content)
    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Kích hoạt', 'Xóa bản nháp'])
    await user.keyboard('{Escape}')

    await openMenuOf(user, mockCueCard.content)
    expect(menuLabels()).not.toContain('Xóa bản nháp')
    expect(menuLabels()).toContain('Tạm dừng')
  })

  it('deletes a draft question after the admin confirms', async () => {
    const deleteCalls = vi.fn()
    useQuestions([{ ...mockPart1Question, status: CONTENT_STATUS.DRAFT }])
    server.use(
      http.delete('*/v1/question/:id', ({ params }) => {
        deleteCalls(params.id)
        return HttpResponse.json({ success: true, data: null })
      }),
    )
    renderView()
    const user = userEvent.setup()

    await openMenuOf(user, mockPart1Question.content)
    await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(deleteCalls).not.toHaveBeenCalled()
    await user.click(within(dialog).getByRole('button', { name: 'Xóa' }))

    await waitFor(() =>
      expect(deleteCalls).toHaveBeenCalledWith(mockPart1Question.id),
    )
  })

  it('opens the add dialog on the part of the tab', async () => {
    urlParams = { part: '2' }
    useQuestions([mockCueCard])
    renderView()
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: /Thêm câu hỏi/ }),
    )

    const dialog = await screen.findByRole('dialog')
    expect(
      within(dialog).getByRole('combobox', { name: /Phần/ }),
    ).toHaveTextContent('Part 2')
    expect(within(dialog).getByLabelText(/Gợi ý/)).toBeInTheDocument()
  })

  describe('on the page of a topic or a cue card', () => {
    const topicScope = { part: 1, topicId: mockTopics[0].id } as const
    const cueCardScope = { part: 3, parentId: mockCueCard.id } as const

    it('asks for the questions of the parent only, with no part tabs, topic filter or parent column', async () => {
      useQuestions([mockPart1Question])
      renderView({ scope: topicScope, parentLabel: 'Hometown' })

      await screen.findByText(mockPart1Question.content)
      expect(Object.fromEntries(requests.at(-1)!.entries())).toEqual({
        part: '1',
        topicId: mockTopics[0].id,
        limit: '12',
      })
      expect(screen.queryByRole('tab')).not.toBeInTheDocument()
      expect(
        screen.queryByRole('combobox', { name: 'Tìm chủ đề' }),
      ).not.toBeInTheDocument()
      expect(
        screen.getAllByRole('columnheader').map((h) => h.textContent),
      ).toEqual(['#', 'Nội dung', 'Trạng thái', 'Thao tác'])
    })

    it('ignores the part and the ids in the URL', async () => {
      urlParams = { part: '2', topicId: 'b'.repeat(24) }
      useQuestions([mockPart3Question])
      renderView({ scope: cueCardScope, parentLabel: mockCueCard.content })

      await screen.findByText(mockPart3Question.content)
      expect(Object.fromEntries(requests.at(-1)!.entries())).toEqual({
        part: '3',
        parentId: mockCueCard.id,
        limit: '12',
      })
    })

    it('adds a question with the topic locked, in one dialog with an add tab and a JSON tab', async () => {
      useQuestions([mockPart1Question])
      renderView({ scope: topicScope, parentLabel: 'Hometown' })
      const user = userEvent.setup()

      await user.click(
        await screen.findByRole('button', { name: /Thêm câu hỏi/ }),
      )

      const dialog = await screen.findByRole('dialog')
      const topic = within(dialog).getByRole('combobox', { name: /Chủ đề/ })
      expect(topic).toHaveValue('Hometown')
      expect(topic).toBeDisabled()
      expect(
        within(dialog).getByRole('tab', { name: 'Thêm một câu' }),
      ).toHaveAttribute('aria-selected', 'true')
      await user.click(
        within(dialog).getByRole('tab', { name: /Nhập từ JSON/ }),
      )
      expect(
        await within(dialog).findByRole('button', { name: 'Chèn mẫu' }),
      ).toBeInTheDocument()
    })

    it('adds a Part 3 question with the cue card locked', async () => {
      useQuestions([mockPart3Question])
      renderView({ scope: cueCardScope, parentLabel: mockCueCard.content })
      const user = userEvent.setup()

      await user.click(
        await screen.findByRole('button', { name: /Thêm câu hỏi/ }),
      )

      const card = within(await screen.findByRole('dialog')).getByRole(
        'combobox',
        {
          name: /Cue card/,
        },
      )
      expect(card).toBeDisabled()
      expect(card).toHaveValue(mockCueCard.content)
    })

    it('activates every draft of the parent after the admin confirms', async () => {
      const calls = vi.fn()
      useQuestions([mockPart1Question])
      server.use(
        http.put('*/v1/question/activate-drafts', async ({ request }) => {
          calls(await request.json())
          return HttpResponse.json({ success: true, data: { activated: 3 } })
        }),
      )
      renderView({ scope: topicScope, parentLabel: 'Hometown' })
      const user = userEvent.setup()

      await user.click(
        await screen.findByRole('button', {
          name: /Kích hoạt tất cả bản nháp/,
        }),
      )
      const dialog = await screen.findByRole('alertdialog')
      expect(calls).not.toHaveBeenCalled()
      await user.click(
        within(dialog).getByRole('button', { name: 'Kích hoạt tất cả' }),
      )

      await waitFor(() =>
        expect(calls).toHaveBeenCalledWith({
          part: 1,
          topicId: mockTopics[0].id,
        }),
      )
      expect(toast.success).toHaveBeenCalledWith('Đã kích hoạt 3 câu hỏi')
    })

    it('shows no activate-all button outside a parent page', async () => {
      useQuestions()
      renderView()

      await screen.findAllByText(mockPart1Question.content)
      expect(
        screen.queryByRole('button', { name: /Kích hoạt tất cả bản nháp/ }),
      ).not.toBeInTheDocument()
    })

    it('disables adding when the reason is given', async () => {
      useQuestions([])
      renderView({
        scope: topicScope,
        parentLabel: 'Hometown',
        addDisabledReason: 'Kích hoạt chủ đề trước khi thêm câu hỏi',
      })

      expect(
        await screen.findByRole('button', { name: /Thêm câu hỏi/ }),
      ).toBeDisabled()
    })

    it('shows the empty text of a parent with no question, not the text of a filter', async () => {
      useQuestions([])
      renderView({ scope: topicScope, parentLabel: 'Hometown' })

      expect(await screen.findByText('Chưa có câu hỏi nào')).toBeInTheDocument()
    })
  })

  it('shows the empty state, and a retry on an error', async () => {
    useQuestions([])
    const first = renderView()
    expect(await screen.findByText('Chưa có câu hỏi nào')).toBeInTheDocument()
    first.unmount()

    useQuestions()
    server.use(
      http.get(
        '*/v1/question',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        {
          once: true,
        },
      ),
    )
    renderView()
    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )

    expect(
      await screen.findByText(mockPart1Question.content),
    ).toBeInTheDocument()
  })

  it('[AC10, AC14] shows the word count and opens the vocabulary page', async () => {
    permissions.add(PERMISSION.VOCABULARY.LIST)
    server.use(
      http.get('*/v1/vocabulary/counts', ({ request }) => {
        const ids = new URL(request.url).searchParams.get('questionIds') ?? ''
        return HttpResponse.json({
          success: true,
          data: ids.split(',').map((questionId) => ({ questionId, count: 7 })),
        })
      }),
    )
    const user = userEvent.setup()
    useQuestions([{ ...mockPart1Question, status: CONTENT_STATUS.ACTIVE }])
    renderView()

    expect(await screen.findByText('7')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Thao tác' }))
    await user.click(screen.getByRole('menuitem', { name: 'Xem từ vựng' }))
    expect(push).toHaveBeenCalledWith(
      `/admin/questions/${mockPart1Question.id}/vocabularies`,
    )
  })
})
