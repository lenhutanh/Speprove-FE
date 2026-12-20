import { CONTENT_STATUS } from '@/constants'
import { QUESTION_PERMISSION } from '@/features/question-bank/question-bank.constants'
import messages from '@/messages/vi.json'
import { mockPart1Question } from '@/testing/fixtures/question-bank'
import { mockUnleveledWord, mockWord } from '@/testing/fixtures/vocabulary'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactElement } from 'react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { VOCABULARY_PERMISSION } from '../../vocabulary.constants'
import { QuestionVocabularyView } from './question-vocabulary-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}
const push = vi.fn()

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission?: string | readonly string[], mode?: 'all' | 'any') => {
      const list = [permission ?? []].flat()
      return mode === 'any'
        ? list.some((code) => permissions.has(code))
        : list.every((code) => permissions.has(code))
    },
  }),
  useQueryParams: () => ({
    paramsObj: urlParams,
    setQueryParams: vi.fn(),
    createQueryString: () => '',
  }),
  useDebounce: (value: unknown) => value,
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@/components/layout/breadcrumb-label', () => ({
  useBreadcrumbLabel: vi.fn(),
}))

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
  Element.prototype.releasePointerCapture = vi.fn()
})

const requests: URLSearchParams[] = []
const bodies: unknown[] = []
const ok = (data: unknown) => HttpResponse.json({ success: true, data })

function renderView(view: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>{view}</QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  requests.length = 0
  bodies.length = 0
  urlParams = {}
  permissions.clear()
  Object.values(VOCABULARY_PERMISSION).forEach((code) => permissions.add(code))
  permissions.add(QUESTION_PERMISSION.LIST)
  server.use(
    http.get('*/v1/vocabulary/all', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      return ok([mockWord, mockUnleveledWord])
    }),
    http.get('*/v1/vocabulary/w1', () => ok(mockWord)),
    http.get('*/v1/vocabulary/w1/questions', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      return ok([mockPart1Question])
    }),
    http.get(`*/v1/question/${mockPart1Question.id}`, () =>
      ok({ ...mockPart1Question, status: CONTENT_STATUS.ACTIVE }),
    ),
    http.delete('*/v1/vocabulary/:id/questions/:questionId', ({ params }) => {
      bodies.push(params)
      return ok(null)
    }),
    http.post('*/v1/vocabulary/links', async ({ request }) => {
      bodies.push(await request.json())
      return ok({ linked: 1, skipped: 0 })
    }),
  )
})

describe('QuestionVocabularyView', () => {
  it('[AC10, AC13] lists the words of the question and removes a link', async () => {
    const user = userEvent.setup()
    renderView(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await screen.findByText('bustling')

    expect(requests[0].get('questionId')).toBe(mockPart1Question.id)
    await user.click(screen.getAllByRole('button', { name: 'Thao tác' })[0])
    await user.click(screen.getByRole('menuitem', { name: 'Gỡ khỏi câu hỏi' }))
    await user.click(screen.getByRole('button', { name: 'Gỡ' }))

    await waitFor(() =>
      expect(bodies).toEqual([
        expect.objectContaining({
          id: 'w1',
          questionId: mockPart1Question.id,
        }),
      ]),
    )
  })

  it('[AC5, AC11] creates a word already linked to the question', async () => {
    server.use(
      http.post('*/v1/vocabulary', async ({ request }) => {
        bodies.push(await request.json())
        return ok(mockWord)
      }),
    )
    const user = userEvent.setup()
    renderView(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await user.click(
      await screen.findByRole('button', { name: 'Thêm từ vựng' }),
    )
    await user.type(screen.getByLabelText(/Từ hoặc cụm từ/), 'vivid')
    for (const [label, option] of [
      [/^Loại từ/, 'Tính từ'],
      [/Cấp độ CEFR/, 'B2'],
    ] as const) {
      await user.click(
        within(screen.getByRole('dialog')).getByRole('combobox', {
          name: label,
        }),
      )
      await user.click(screen.getByRole('option', { name: option }))
    }
    await user.type(screen.getByLabelText('Nghĩa tiếng Việt'), 'sống động')
    await user.type(screen.getByLabelText('Câu ví dụ'), 'A vivid memory.')
    await user.click(screen.getByRole('button', { name: 'Thêm từ' }))

    await waitFor(() =>
      expect(bodies).toEqual([
        {
          text: 'vivid',
          type: 'ADJECTIVE',
          cefr: 'B2',
          meaningVi: 'sống động',
          example: 'A vivid memory.',
          questionIds: [mockPart1Question.id],
        },
      ]),
    )
  })

  it('[AC17, AC18] imports a JSON list into the question', async () => {
    server.use(
      http.post('*/v1/vocabulary/import', async ({ request }) => {
        bodies.push(await request.json())
        return ok({ created: 1, linked: 1, skipped: 0 })
      }),
    )
    const words = [
      {
        text: 'vivid',
        type: 'ADJECTIVE',
        cefr: 'B2',
        meaningVi: 'sống động',
        example: 'A vivid memory.',
      },
    ]
    const user = userEvent.setup()
    renderView(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await user.click(
      await screen.findByRole('button', { name: 'Thêm từ vựng' }),
    )
    await user.click(screen.getByRole('tab', { name: 'Nhập từ JSON' }))
    await user.click(screen.getByRole('textbox', { name: /JSON/i }))
    await user.paste(JSON.stringify(words))
    await user.click(screen.getByRole('button', { name: 'Nhập từ vựng' }))

    await waitFor(() =>
      expect(bodies).toEqual([{ questionId: mockPart1Question.id, words }]),
    )
  })

  it('[AC13] edits a word from the question page', async () => {
    server.use(
      http.put('*/v1/vocabulary/w1', async ({ request }) => {
        bodies.push(await request.json())
        return ok(mockWord)
      }),
    )
    const user = userEvent.setup()
    renderView(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await screen.findByText('bustling')

    await user.click(screen.getAllByRole('button', { name: 'Thao tác' })[0])
    await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
    await user.type(screen.getByLabelText('Nghĩa tiếng Việt'), ' lắm')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(bodies).toEqual([{ meaningVi: 'nhộn nhịp lắm' }]),
    )
  })

  it('[AC12] links picked words and locks the linked ones', async () => {
    const user = userEvent.setup()
    renderView(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await screen.findByText('bustling')

    await user.click(screen.getByRole('button', { name: 'Thêm từ vựng' }))
    await user.click(screen.getByRole('tab', { name: 'Chọn từ có sẵn' }))
    await screen.findByText('Đã có')
    await user.click(screen.getAllByRole('checkbox')[1])
    await user.click(screen.getByRole('button', { name: 'Thêm (1)' }))

    await waitFor(() =>
      expect(bodies).toEqual([
        { vocabularyIds: ['w2'], questionIds: [mockPart1Question.id] },
      ]),
    )
  })

  it('[AC10] blocks adding on a draft question', async () => {
    server.use(
      http.get(`*/v1/question/${mockPart1Question.id}`, () =>
        ok({ ...mockPart1Question, status: CONTENT_STATUS.DRAFT }),
      ),
    )
    renderView(<QuestionVocabularyView questionId={mockPart1Question.id} />)

    expect(
      await screen.findByRole('button', { name: 'Thêm từ vựng' }),
    ).toBeDisabled()
  })
})
