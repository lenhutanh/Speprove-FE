import { CONTENT_STATUS } from '@/constants'
import { QUESTION_PERMISSION } from '@/features/question-bank/question-bank.constants'
import messages from '@/messages/vi.json'
import { mockPart1Question } from '@/testing/fixtures/question-bank'
import { mockUnleveledWord, mockWord } from '@/testing/fixtures/vocabulary'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactElement } from 'react'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { VOCABULARY_PERMISSION } from '../../vocabulary.constants'
import { WordQuestionView } from './word-question-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}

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
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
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

describe('WordQuestionView', () => {
  it('[AC15] lists the questions of the word with the filters of the URL', async () => {
    urlParams = { part: '1', status: CONTENT_STATUS.ACTIVE }
    renderView(<WordQuestionView wordId='w1' />)

    expect(
      await screen.findByText(mockPart1Question.content),
    ).toBeInTheDocument()
    expect(requests[0].get('part')).toBe('1')
    expect(requests[0].get('status')).toBe(CONTENT_STATUS.ACTIVE)
  })

  it('[AC16] links a picked question to the word', async () => {
    server.use(
      http.get('*/v1/question', () =>
        ok([{ ...mockPart1Question, id: 'q-new', content: 'A new one' }]),
      ),
    )
    const user = userEvent.setup()
    renderView(<WordQuestionView wordId='w1' />)

    await user.click(
      await screen.findByRole('button', { name: 'Thêm câu hỏi' }),
    )
    await screen.findByText('A new one')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: 'Thêm (1)' }))

    await waitFor(() =>
      expect(bodies).toEqual([
        { vocabularyIds: ['w1'], questionIds: ['q-new'] },
      ]),
    )
  })

  it('[AC16] locks a linked question and a draft in the picker', async () => {
    server.use(
      http.get('*/v1/question', () =>
        ok([
          mockPart1Question,
          {
            ...mockPart1Question,
            id: 'q-draft',
            content: 'A draft one',
            status: CONTENT_STATUS.DRAFT,
          },
        ]),
      ),
    )
    const user = userEvent.setup()
    renderView(<WordQuestionView wordId='w1' />)

    await user.click(
      await screen.findByRole('button', { name: 'Thêm câu hỏi' }),
    )
    await screen.findByText('A draft one')

    expect(screen.getByText('Đã có')).toBeInTheDocument()
    screen.getAllByRole('checkbox').forEach((box) => expect(box).toBeDisabled())
  })
})
