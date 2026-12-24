import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockPart1Question } from '@/testing/fixtures/question-bank'
import { mockUnleveledWord, mockWord } from '@/testing/fixtures/vocabulary'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { WordQuestionView } from './word-question-view'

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

describe('WordQuestionView', () => {
  it('[AC15] lists the questions of the word with the filters of the URL', async () => {
    openAdminPage(ALL, { part: '1', status: CONTENT_STATUS.ACTIVE })
    renderScreen(<WordQuestionView wordId='w1' />)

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
    renderScreen(<WordQuestionView wordId='w1' />)

    await user.click(
      await screen.findByRole('button', { name: 'Gắn thêm câu hỏi' }),
    )
    await screen.findByText('A new one')
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: 'Gắn 1 câu' }))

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
    renderScreen(<WordQuestionView wordId='w1' />)

    await user.click(
      await screen.findByRole('button', { name: 'Gắn thêm câu hỏi' }),
    )
    await screen.findByText('A draft one')

    expect(screen.getByText('Đã gắn từ này')).toBeInTheDocument()
    screen.getAllByRole('checkbox').forEach((box) => expect(box).toBeDisabled())
  })

  it('[AC13] takes the word off a question after the confirm', async () => {
    const user = userEvent.setup()
    renderScreen(<WordQuestionView wordId='w1' />)

    await user.click(
      await screen.findByRole('button', {
        name: `Gỡ khỏi ${mockPart1Question.content}`,
      }),
    )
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
})
