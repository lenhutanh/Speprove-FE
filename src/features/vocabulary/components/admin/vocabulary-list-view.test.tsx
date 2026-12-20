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
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { VOCABULARY_PERMISSION } from '../../vocabulary.constants'
import { VocabularyListView } from './vocabulary-list-view'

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

describe('VocabularyListView', () => {
  it('[AC3, AC4, AC27] lists words with the filters of the URL', async () => {
    urlParams = { cefr: 'C1', type: 'ADJECTIVE', status: 'wrong' }
    renderView(<VocabularyListView />)

    expect(await screen.findByText('bustling')).toBeInTheDocument()
    expect(screen.getByText('Chưa gán')).toBeInTheDocument()
    expect(requests[0].get('cefr')).toBe('C1')
    expect(requests[0].get('type')).toBe('ADJECTIVE')
    expect(requests[0].has('status')).toBe(false)
  })

  it('[AC2, AC15] hides what the permissions do not allow', async () => {
    permissions.clear()
    permissions.add(VOCABULARY_PERMISSION.LIST)
    permissions.add(QUESTION_PERMISSION.LIST)
    const user = userEvent.setup()
    renderView(<VocabularyListView />)
    await screen.findByText('bustling')

    expect(screen.queryByRole('button', { name: 'Thêm từ vựng' })).toBeNull()
    await user.click(screen.getAllByRole('button', { name: 'Thao tác' })[0])
    expect(
      screen.getAllByRole('menuitem').map((item) => item.textContent),
    ).toEqual(['Xem câu hỏi'])
    await user.click(screen.getByRole('menuitem', { name: 'Xem câu hỏi' }))
    expect(push).toHaveBeenCalledWith('/admin/vocabularies/w1')
  })
})

describe('VocabularyListView changes', () => {
  it('[AC9] deletes a word only after the confirm', async () => {
    server.use(
      http.delete('*/v1/vocabulary/w1', () => {
        bodies.push('deleted')
        return ok(null)
      }),
    )
    const user = userEvent.setup()
    renderView(<VocabularyListView />)
    await screen.findByText('bustling')

    await user.click(screen.getAllByRole('button', { name: 'Thao tác' })[0])
    await user.click(screen.getByRole('menuitem', { name: 'Xóa' }))
    expect(bodies).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Xóa' }))

    await waitFor(() => expect(bodies).toEqual(['deleted']))
  })
})

describe('VocabularyListView edits', () => {
  it('[AC8] turns a word off only after the confirm', async () => {
    server.use(
      http.put('*/v1/vocabulary/w1/status', async ({ request }) => {
        bodies.push(await request.json())
        return ok(mockWord)
      }),
    )
    const user = userEvent.setup()
    renderView(<VocabularyListView />)
    await screen.findByText('bustling')

    await user.click(screen.getAllByRole('button', { name: 'Thao tác' })[0])
    await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
    expect(bodies).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Tạm dừng' }))

    await waitFor(() => expect(bodies).toEqual([{ status: 'INACTIVE' }]))
  })

  it('[AC5, AC6, AC7] sends only the emptied IPA and keeps the dialog open on a refusal', async () => {
    server.use(
      http.get('*/v1/vocabulary/all', () =>
        ok([{ ...mockWord, ipaUs: '/x/' }]),
      ),
      http.put('*/v1/vocabulary/w1', async ({ request }) => {
        bodies.push(await request.json())
        return HttpResponse.json(
          { success: false, message: 'This word already exists' },
          { status: 409 },
        )
      }),
    )
    const user = userEvent.setup()
    renderView(<VocabularyListView />)
    await screen.findByText('bustling')

    await user.click(screen.getByRole('button', { name: 'Thao tác' }))
    await user.click(screen.getByRole('menuitem', { name: 'Chỉnh sửa' }))
    await user.clear(screen.getByLabelText('Phiên âm US'))
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('This word already exists'),
    )
    expect(bodies).toEqual([{ ipaUs: '' }])
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})

describe('VocabularyListView adding', () => {
  it('[AC2] offers one add button with a single and a JSON tab', async () => {
    const user = userEvent.setup()
    renderView(<VocabularyListView />)
    await user.click(screen.getByRole('button', { name: 'Thêm từ vựng' }))

    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Thêm một từ',
      'Nhập từ JSON',
    ])
  })
})
