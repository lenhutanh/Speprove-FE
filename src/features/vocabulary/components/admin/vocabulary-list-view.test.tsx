import { CONTENT_STATUS, ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockPart1Question } from '@/testing/fixtures/question-bank'
import { mockUnleveledWord, mockWord } from '@/testing/fixtures/vocabulary'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { VocabularyListView } from './vocabulary-list-view'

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

const ALL = [...Object.values(PERMISSION.VOCABULARY), PERMISSION.QUESTION.LIST]
const MENU = 'Tùy chọn của bustling'

const requests: URLSearchParams[] = []
const bodies: unknown[] = []
const ok = (data: unknown) => HttpResponse.json({ success: true, data })

beforeEach(() => {
  requests.length = 0
  bodies.length = 0
  openAdminPage(ALL)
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
    openAdminPage(ALL, { cefr: 'C1', type: 'ADJECTIVE', status: 'wrong' })
    renderScreen(<VocabularyListView />)

    expect(await screen.findByText('bustling')).toBeInTheDocument()
    expect(screen.getByText('Chưa xếp')).toBeInTheDocument()
    expect(requests[0].get('cefr')).toBe('C1')
    expect(requests[0].get('type')).toBe('ADJECTIVE')
    expect(requests[0].has('status')).toBe(false)
  })

  it('[AC2, AC15] hides what the permissions do not allow', async () => {
    openAdminPage([PERMISSION.VOCABULARY.LIST, PERMISSION.QUESTION.LIST])
    const user = userEvent.setup()
    renderScreen(<VocabularyListView />)
    await screen.findByText('bustling')

    expect(screen.queryByRole('button', { name: 'Thêm từ' })).toBeNull()
    await user.click(screen.getByRole('button', { name: MENU }))
    expect(
      screen.getAllByRole('menuitem').map((item) => item.textContent),
    ).toEqual(['Xem câu hỏi'])
    await user.click(screen.getByRole('menuitem', { name: 'Xem câu hỏi' }))
    expect(adminPage.push).toHaveBeenCalledWith('/admin/vocabularies/w1')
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
    renderScreen(<VocabularyListView />)
    await screen.findByText('bustling')

    await user.click(screen.getByRole('button', { name: MENU }))
    await user.click(screen.getByRole('menuitem', { name: 'Xóa từ' }))
    expect(bodies).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Xóa từ' }))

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
    renderScreen(<VocabularyListView />)
    await screen.findByText('bustling')

    await user.click(screen.getByRole('button', { name: MENU }))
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
          {
            success: false,
            message: 'This word already exists',
            errorCode: ErrorCodes.DUPLICATE_ENTRY,
          },
          { status: 409 },
        )
      }),
    )
    const user = userEvent.setup()
    renderScreen(<VocabularyListView />)
    await screen.findByText('bustling')

    await user.click(screen.getByRole('button', { name: MENU }))
    await user.click(screen.getByRole('menuitem', { name: 'Sửa' }))
    await user.clear(screen.getByLabelText('Phiên âm Mỹ'))
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Kho đã có từ này với loại từ đó rồi.',
    )
    expect(bodies).toEqual([{ ipaUs: '' }])
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})

describe('VocabularyListView adding', () => {
  it('[AC2] offers one add button with a single and a JSON tab', async () => {
    const user = userEvent.setup()
    renderScreen(<VocabularyListView />)
    await user.click(screen.getByRole('button', { name: 'Thêm từ' }))

    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Một từ',
      'Nhập từ JSON',
    ])
  })
})
