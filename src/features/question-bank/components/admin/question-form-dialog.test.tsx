import { PART_KIND } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import {
  mockCueCard,
  mockPart1Question,
  mockTopics,
} from '@/testing/fixtures/question-bank'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { QuestionFormDialog } from './question-form-dialog'

const permissions = new Set<string>()

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission?: string) => !permission || permissions.has(permission),
  }),
  useQueryParams: () => ({ paramsObj: {}, setQueryParams: vi.fn() }),
  useDebounce: (value: unknown) => value,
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

type Props = Partial<Parameters<typeof QuestionFormDialog>[0]>

function renderDialog(props: Props = {}) {
  const onOpenChange = vi.fn()
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <QuestionFormDialog open onOpenChange={onOpenChange} {...props} />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
  return { onOpenChange }
}

const lockedTopic = { id: mockTopics[0].id, label: 'Hometown' }
const lockedCueCard = { id: mockCueCard.id, label: mockCueCard.content }

describe('QuestionFormDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    permissions.add(PERMISSION.TOPIC.LIST)
    server.use(
      http.get('*/v1/topic', () =>
        HttpResponse.json({ success: true, data: mockTopics }),
      ),
      http.get('*/v1/question', () =>
        HttpResponse.json({ success: true, data: [mockCueCard] }),
      ),
    )
  })

  it('adds a Part 1 question under the locked topic', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/question', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({
          success: true,
          message: 'Đã thêm',
          data: {},
        })
      }),
    )
    const { onOpenChange } = renderDialog({ lockedTopic })
    const user = userEvent.setup()

    expect(screen.getByRole('combobox', { name: /Chủ đề/ })).toBeDisabled()
    await user.type(screen.getByLabelText(/Câu hỏi/), '  Where do you live?  ')
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(body).toHaveBeenCalledWith({
      part: 1,
      content: 'Where do you live?',
      topicId: lockedTopic.id,
    })
    expect(toast.success).toHaveBeenCalledWith('Đã thêm')
  })

  it('needs a topic for Part 1 before it sends', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/question', () => {
        body()
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderDialog()
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/Câu hỏi/), 'Where do you live?')
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))

    await waitFor(() =>
      expect(screen.getAllByRole('alert').length).toBeGreaterThan(0),
    )
    expect(body).not.toHaveBeenCalled()
  })

  it('adds a Part 2 cue card with its category and one bullet per line', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/question', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderDialog({ initialPart: PART_KIND.TWO })
    const user = userEvent.setup()

    expect(screen.getByRole('tab', { name: /Nhập từ JSON/ })).toBeEnabled()
    await user.type(
      screen.getByLabelText(/Nội dung cue card/),
      'Describe a park',
    )
    await user.click(screen.getByRole('combobox', { name: /Nhóm/ }))
    await user.click(await screen.findByRole('option', { name: 'Place' }))
    await user.type(screen.getByLabelText(/Gợi ý/), 'where{enter}{enter}why')
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({
        part: 2,
        content: 'Describe a park',
        category: 'PLACE',
        difficulty: 'MEDIUM',
        bulletPoints: ['where', 'why'],
      }),
    )
  })

  it('adds a Part 3 question under the locked cue card', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/question', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderDialog({ lockedCueCard })
    const user = userEvent.setup()

    const card = screen.getByRole('combobox', { name: /Cue card/ })
    expect(card).toBeDisabled()
    expect(card).toHaveValue(mockCueCard.content)
    await user.type(screen.getByLabelText(/Câu hỏi/), 'Why do people travel?')
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({
        part: 3,
        content: 'Why do people travel?',
        parentId: mockCueCard.id,
      }),
    )
  })

  it('disables the Part 1 option when the admin cannot list topics', async () => {
    permissions.clear()
    renderDialog({ initialPart: PART_KIND.THREE })
    const user = userEvent.setup()

    await user.click(screen.getByRole('combobox', { name: /Phần/ }))

    expect(
      await screen.findByRole('option', { name: 'Part 1' }),
    ).toHaveAttribute('aria-disabled', 'true')
  })

  it('imports a list under the locked topic and reports created and reused', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/question/import', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json(
          { success: true, data: { created: 1, reused: 1 } },
          { status: 201 },
        )
      }),
    )
    renderDialog({ lockedTopic })
    const user = userEvent.setup()

    await user.click(screen.getByRole('tab', { name: /Nhập từ JSON/ }))
    const panel = screen.getByRole('tabpanel')
    await user.click(within(panel).getByRole('button', { name: 'Chèn mẫu' }))
    await user.click(
      within(panel).getByRole('button', { name: 'Nhập câu hỏi' }),
    )

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({
        part: 1,
        topicId: lockedTopic.id,
        contents: [
          'Do you work or are you a student?',
          'Why did you choose that?',
        ],
      }),
    )
    expect(
      await within(panel).findByText(
        /Đã tạo 1 câu nháp mới, dùng lại 1 câu đã có/,
      ),
    ).toBeInTheDocument()
  })

  it('imports cue cards from JSON with no parent to pick', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/question/import', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json(
          { success: true, data: { created: 1, reused: 0 } },
          { status: 201 },
        )
      }),
    )
    renderDialog({ initialPart: PART_KIND.TWO })
    const user = userEvent.setup()

    await user.click(screen.getByRole('tab', { name: /Nhập từ JSON/ }))
    const panel = screen.getByRole('tabpanel')
    await user.click(within(panel).getByRole('button', { name: 'Chèn mẫu' }))
    await user.click(
      within(panel).getByRole('button', { name: 'Nhập cue card' }),
    )

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({
        part: 2,
        cueCards: [
          {
            content: 'Describe a place you like to visit.',
            category: 'PLACE',
            difficulty: 'MEDIUM',
            bulletPoints: ['where it is', 'what you do there'],
          },
        ],
      }),
    )
    expect(
      await within(panel).findByText(/Đã tạo 1 câu nháp mới/),
    ).toBeInTheDocument()
  })

  it('imports Part 3 under the locked cue card', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/question/import', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json(
          { success: true, data: { created: 2, reused: 0 } },
          { status: 201 },
        )
      }),
    )
    renderDialog({ lockedCueCard })
    const user = userEvent.setup()

    await user.click(screen.getByRole('tab', { name: /Nhập từ JSON/ }))
    const panel = screen.getByRole('tabpanel')
    await user.click(within(panel).getByRole('button', { name: 'Chèn mẫu' }))
    await user.click(
      within(panel).getByRole('button', { name: 'Nhập câu hỏi' }),
    )

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith(
        expect.objectContaining({ part: 3, parentId: mockCueCard.id }),
      ),
    )
  })

  it('asks for a topic before the import button can work', async () => {
    renderDialog()
    const user = userEvent.setup()

    await user.click(screen.getByRole('tab', { name: /Nhập từ JSON/ }))
    const panel = screen.getByRole('tabpanel')
    await user.click(within(panel).getByRole('button', { name: 'Chèn mẫu' }))

    expect(within(panel).getByText(/Chọn chủ đề ở trên/)).toBeInTheDocument()
    expect(
      within(panel).getByRole('button', { name: 'Nhập câu hỏi' }),
    ).toBeDisabled()
  })

  it('edits only the changed fields, with no part or parent to change', async () => {
    const body = vi.fn()
    server.use(
      http.put('*/v1/question/:id', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({ success: true, message: 'Đã lưu', data: {} })
      }),
    )
    renderDialog({ question: mockPart1Question })
    const user = userEvent.setup()

    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Lưu thay đổi' })).toBeDisabled()
    await user.type(screen.getByLabelText(/Câu hỏi/), ' now')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({
        content: 'Where is your hometown? now',
      }),
    )
  })

  it('changes only the difficulty of a cue card, and shows none for a Part 1 question', async () => {
    const body = vi.fn()
    server.use(
      http.put('*/v1/question/:id', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({ success: true, message: 'Đã lưu', data: {} })
      }),
    )
    const user = userEvent.setup()
    renderDialog({ question: mockCueCard })

    const difficulty = screen.getByRole('combobox', { name: /Độ khó/ })
    expect(difficulty).toHaveTextContent('Khó')
    await user.click(difficulty)
    await user.click(await screen.findByRole('option', { name: 'Dễ' }))
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({ difficulty: 'EASY' }),
    )

    cleanup()
    renderDialog({ question: mockPart1Question })
    expect(
      screen.queryByRole('combobox', { name: /Độ khó/ }),
    ).not.toBeInTheDocument()
  })

  it('keeps the dialog open when the request fails', async () => {
    server.use(
      http.post('*/v1/question', () =>
        HttpResponse.json({ success: false, message: 'Lỗi' }, { status: 422 }),
      ),
    )
    const { onOpenChange } = renderDialog({ lockedTopic })
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/Câu hỏi/), 'Where?')
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
  })
})
