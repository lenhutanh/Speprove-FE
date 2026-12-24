import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockPart1Question } from '@/testing/fixtures/question-bank'
import { mockUnleveledWord, mockWord } from '@/testing/fixtures/vocabulary'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { QuestionVocabularyView } from './question-vocabulary-view'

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

describe('QuestionVocabularyView', () => {
  it('[AC10, AC13] lists the words of the question and removes a link', async () => {
    const user = userEvent.setup()
    renderScreen(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await screen.findByText('bustling')

    expect(requests[0].get('questionId')).toBe(mockPart1Question.id)
    await user.click(screen.getByRole('button', { name: 'Gỡ bustling' }))
    expect(bodies).toEqual([])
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
    renderScreen(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await user.click(await screen.findByRole('button', { name: 'Thêm từ' }))
    await user.click(screen.getByRole('tab', { name: 'Từ mới' }))
    await user.type(screen.getByLabelText(/Từ hoặc cụm từ/), 'vivid')
    for (const [label, option] of [
      [/^Loại từ/, 'Tính từ'],
      [/CEFR/, 'B2'],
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
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Thêm từ',
      }),
    )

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
    renderScreen(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await user.click(await screen.findByRole('button', { name: 'Thêm từ' }))
    await user.click(screen.getByRole('tab', { name: 'JSON' }))
    await user.click(screen.getByRole('textbox', { name: /JSON/i }))
    await user.paste(JSON.stringify(words))
    await user.click(screen.getByRole('button', { name: 'Nhập 1 từ' }))

    await waitFor(() =>
      expect(bodies).toEqual([{ questionId: mockPart1Question.id, words }]),
    )
  })

  it('marks a paused word, which learners do not see', async () => {
    server.use(
      http.get('*/v1/vocabulary/all', () =>
        ok([{ ...mockWord, status: 'INACTIVE' }, mockUnleveledWord]),
      ),
    )
    renderScreen(<QuestionVocabularyView questionId={mockPart1Question.id} />)

    const row = (await screen.findByText('bustling')).closest('tr')!
    expect(within(row).getByText('Tạm dừng')).toBeInTheDocument()
    expect(screen.getAllByText('Tạm dừng')).toHaveLength(1)
  })

  it('[AC12] links picked words and locks the linked ones', async () => {
    const user = userEvent.setup()
    renderScreen(<QuestionVocabularyView questionId={mockPart1Question.id} />)
    await screen.findByText('bustling')

    await user.click(screen.getByRole('button', { name: 'Thêm từ' }))
    await screen.findByText('Đã gắn vào câu này')
    await user.click(screen.getAllByRole('checkbox')[1])
    await user.click(screen.getByRole('button', { name: 'Gắn 1 từ' }))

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
    renderScreen(<QuestionVocabularyView questionId={mockPart1Question.id} />)

    expect(
      await screen.findByRole('button', { name: 'Thêm từ' }),
    ).toBeDisabled()
  })
})
