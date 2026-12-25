import { ErrorCodes, PART_KIND } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  mockCueCard,
  mockPart1Question,
  mockPart3Question,
  mockThemeOverview,
  mockThemes,
  mockTopics,
} from '@/testing/fixtures/question-bank'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ComponentProps } from 'react'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { QuestionFormDialog } from './question-form-dialog'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(stubPointerApis)

const topic = { id: mockTopics[0].id, label: 'Hometown' }
const cueCard = { id: mockCueCard.id, label: mockCueCard.content }

type Props = Omit<
  ComponentProps<typeof QuestionFormDialog>,
  'open' | 'onOpenChange'
>

const renderDialog = (props: Props) => {
  const onOpenChange = vi.fn()
  renderScreen(
    <QuestionFormDialog open onOpenChange={onOpenChange} {...props} />,
  )
  return { onOpenChange, user: userEvent.setup() }
}

const sent = vi.fn()
const record = async ({ request }: { request: Request }) => {
  sent(request.method, new URL(request.url).pathname, await request.json())
  return HttpResponse.json({ success: true, data: { created: 1, reused: 1 } })
}
const lastBody = () => sent.mock.lastCall?.[2]

describe('QuestionFormDialog', () => {
  beforeEach(() => {
    openAdminPage([PERMISSION.TOPIC.LIST])
    server.use(
      http.get('*/v1/topic', () =>
        HttpResponse.json({
          success: true,
          data: [
            ...mockTopics,
            {
              ...mockTopics[0],
              id: 'f'.repeat(24),
              name: 'New',
              status: 'DRAFT',
            },
          ],
        }),
      ),
      http.get('*/v1/question', () =>
        HttpResponse.json({ success: true, data: [mockCueCard] }),
      ),
      http.post('*/v1/question', record),
      http.post('*/v1/question/import', record),
      http.put('*/v1/question/:id', record),
    )
  })

  it('adds a Part 1 question to a topic that is searched for', async () => {
    const { onOpenChange, user } = renderDialog({ part: PART_KIND.ONE })

    await user.type(screen.getByLabelText('Câu hỏi Part 1'), '  Do you sing?  ')
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(sent).not.toHaveBeenCalled()

    await user.click(screen.getByRole('combobox', { name: 'Thuộc chủ đề' }))
    await screen.findByText('Music')
    expect(screen.queryByText('New')).not.toBeInTheDocument()
    await user.click(screen.getByText('Music'))
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(lastBody()).toEqual({
      part: 1,
      content: 'Do you sing?',
      topicId: mockTopics[1].id,
    })
    expect(toast.success).toHaveBeenCalledWith(
      'Đã thêm câu hỏi, đang là bản nháp',
    )
  })

  it('adds a cue card with one hint a line', async () => {
    const { user } = renderDialog({ part: PART_KIND.TWO })

    await user.type(
      screen.getByLabelText('Đề bài cue card Part 2'),
      'Describe a park',
    )
    await user.type(screen.getByLabelText(/Gợi ý/), 'where{enter}{enter}why')
    await user.click(screen.getByRole('combobox', { name: 'Loại' }))
    await user.click(await screen.findByRole('option', { name: 'Nơi chốn' }))
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))

    await waitFor(() =>
      expect(lastBody()).toEqual({
        part: 2,
        content: 'Describe a park',
        category: 'PLACE',
        difficulty: 'MEDIUM',
        bulletPoints: ['where', 'why'],
      }),
    )
  })

  it('adds a Part 3 question to the cue card of the page', async () => {
    const { user } = renderDialog({ part: PART_KIND.THREE, parent: cueCard })

    expect(
      screen.getByRole('combobox', { name: 'Đi kèm cue card' }),
    ).toBeDisabled()
    await user.type(screen.getByLabelText('Câu hỏi Part 3'), 'Why travel?')
    await user.click(screen.getByRole('button', { name: 'Thêm câu hỏi' }))

    await waitFor(() =>
      expect(lastBody()).toEqual({
        part: 3,
        content: 'Why travel?',
        parentId: mockCueCard.id,
      }),
    )
  })

  it.each([
    [
      PART_KIND.ONE,
      topic,
      'Nhập 2 câu',
      { part: 1, topicId: topic.id, contents: expect.any(Array) },
    ],
    [
      PART_KIND.TWO,
      undefined,
      'Nhập 1 cue card',
      { part: 2, cueCards: [expect.objectContaining({ category: 'PLACE' })] },
    ],
    [
      PART_KIND.THREE,
      cueCard,
      'Nhập 2 câu',
      { part: 3, parentId: cueCard.id, contents: expect.any(Array) },
    ],
  ])(
    'imports Part %i from JSON and reports it',
    async (part, parent, button, body) => {
      const { user } = renderDialog({ part, parent })

      await user.click(screen.getByRole('tab', { name: 'Nhập từ JSON' }))
      await user.click(screen.getByRole('button', { name: 'Chèn mẫu' }))
      await user.click(screen.getByRole('button', { name: button }))

      expect(
        await screen.findByText('Đã tạo 1 câu nháp, giữ nguyên 1 câu đã có.'),
      ).toBeInTheDocument()
      expect(lastBody()).toEqual(body)
    },
  )

  it('imports nothing before a topic is chosen', async () => {
    const { user } = renderDialog({ part: PART_KIND.ONE })

    await user.click(screen.getByRole('tab', { name: 'Nhập từ JSON' }))
    await user.click(screen.getByRole('button', { name: 'Chèn mẫu' }))

    expect(
      screen.getByText('Chọn chủ đề ở trên trước khi nhập.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nhập 2 câu' })).toBeDisabled()
  })

  it('sends only what changed when it edits', async () => {
    const { user } = renderDialog({
      part: PART_KIND.TWO,
      question: mockCueCard,
    })

    expect(screen.getByRole('button', { name: 'Lưu thay đổi' })).toBeDisabled()
    await user.click(screen.getByRole('combobox', { name: 'Độ khó' }))
    await user.click(await screen.findByRole('option', { name: 'Dễ' }))
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() => expect(lastBody()).toEqual({ difficulty: 'EASY' }))
  })

  it('[learning-path-v2 AC2] sets the theme of a cue card, and of no other part', async () => {
    openAdminPage([PERMISSION.TOPIC.LIST, PERMISSION.THEME.LIST])
    server.use(
      http.get('*/v1/theme', () =>
        HttpResponse.json({ success: true, data: mockThemeOverview }),
      ),
    )
    const { user } = renderDialog({
      part: PART_KIND.TWO,
      question: mockCueCard,
    })

    await user.click(
      await screen.findByRole('combobox', { name: 'Chủ đề lớn' }),
    )
    await user.click(await screen.findByRole('option', { name: 'Du lịch' }))
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(lastBody()).toEqual({ themeId: mockThemes[0].id }),
    )
    cleanup()
    renderDialog({ part: PART_KIND.ONE, question: mockPart1Question })
    expect(
      screen.queryByRole('combobox', { name: 'Chủ đề lớn' }),
    ).not.toBeInTheDocument()
  })

  it('imports a cue card with the code of its theme', async () => {
    const { user } = renderDialog({ part: PART_KIND.TWO })
    const cards = [
      { content: 'Describe a trip', category: 'PLACE', theme: 'travel' },
    ]

    await user.click(screen.getByRole('tab', { name: 'Nhập từ JSON' }))
    await user.click(screen.getByLabelText('Dán JSON vào đây'))
    await user.paste(JSON.stringify(cards))
    await user.click(screen.getByRole('button', { name: 'Nhập 1 cue card' }))

    await waitFor(() =>
      expect(lastBody()).toEqual({
        part: 2,
        cueCards: [{ ...cards[0], bulletPoints: [] }],
      }),
    )
    await user.click(await screen.findByRole('button', { name: 'Xong' }))
  })

  it('explains an import with a theme code that does not exist', async () => {
    server.use(
      http.post('*/v1/question/import', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'Unknown theme: nope',
            errorCode: ErrorCodes.VALIDATION_ERROR,
          },
          { status: 422 },
        ),
      ),
    )
    const { user } = renderDialog({ part: PART_KIND.TWO })

    await user.click(screen.getByRole('tab', { name: 'Nhập từ JSON' }))
    await user.click(screen.getByRole('button', { name: 'Chèn mẫu' }))
    await user.click(screen.getByRole('button', { name: 'Nhập 1 cue card' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining('mã chủ đề lớn'),
      ),
    )
  })

  it('moves a question to another topic', async () => {
    const { user } = renderDialog({
      part: PART_KIND.ONE,
      question: mockPart1Question,
    })

    const field = screen.getByRole('combobox', { name: 'Thuộc chủ đề' })
    expect(field).toHaveValue('Hometown')
    await user.click(field)
    await user.click(await screen.findByText('Music'))
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(lastBody()).toEqual({ topicId: mockTopics[1].id }),
    )
  })

  it('explains why a question of a forecast cannot move, and stays open', async () => {
    server.use(
      http.put('*/v1/question/:id', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'This question is in a forecast',
            errorCode: ErrorCodes.BUSINESS_RULE_VIOLATION,
          },
          { status: 422 },
        ),
      ),
    )
    const { onOpenChange, user } = renderDialog({
      part: PART_KIND.THREE,
      question: mockPart3Question,
    })

    await user.type(screen.getByLabelText('Câu hỏi Part 3'), ' Why?')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Gỡ khỏi bộ đề trước',
    )
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})
