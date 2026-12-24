import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  mockCueCard,
  mockPart1Question,
  mockPart3Question,
} from '@/testing/fixtures/question-bank'
import { mockWord } from '@/testing/fixtures/vocabulary'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { CueCardDetailView } from './cue-card-detail-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)

beforeAll(stubPointerApis)

const ALL = [
  ...Object.values(PERMISSION.QUESTION),
  ...Object.values(PERMISSION.VOCABULARY),
]
const requests: Record<string, string>[] = []

const useCueCard = (card = mockCueCard) =>
  server.use(
    http.get('*/v1/question/:id', () =>
      HttpResponse.json({ success: true, data: card }),
    ),
    http.get('*/v1/question', ({ request }) => {
      requests.push(Object.fromEntries(new URL(request.url).searchParams))
      return HttpResponse.json({ success: true, data: [mockPart3Question] })
    }),
    http.get('*/v1/vocabulary/counts', () =>
      HttpResponse.json({
        success: true,
        data: [{ questionId: mockPart3Question.id, count: 7 }],
      }),
    ),
    http.get('*/v1/vocabulary/all', () =>
      HttpResponse.json({ success: true, data: [mockWord] }),
    ),
  )

describe('CueCardDetailView', () => {
  beforeEach(() => {
    requests.length = 0
    openAdminPage(ALL)
  })

  it('shows the card with its hints and its Part 3 questions', async () => {
    useCueCard()
    renderScreen(<CueCardDetailView questionId={mockCueCard.id} />)

    expect(
      await screen.findByRole('heading', { name: mockCueCard.content }),
    ).toBeInTheDocument()
    expect(screen.getByText('Nơi chốn')).toBeInTheDocument()
    expect(screen.getByText('why you like it')).toBeInTheDocument()
    const row = (await screen.findByText(mockPart3Question.content)).closest(
      'tr',
    )!
    expect(await within(row).findByText('7')).toBeInTheDocument()
    expect(requests).toContainEqual({
      part: '3',
      parentId: mockCueCard.id,
      limit: '12',
    })
  })

  it('keeps the words of the card on a tab in the address', async () => {
    useCueCard()
    const { unmount } = renderScreen(
      <CueCardDetailView questionId={mockCueCard.id} />,
    )
    await userEvent.click(await screen.findByRole('tab', { name: 'Từ vựng' }))
    expect(adminPage.setQueryParams).toHaveBeenCalledWith(
      { tab: 'words' },
      { replace: true },
    )
    unmount()

    openAdminPage(ALL, { tab: 'words' })
    renderScreen(<CueCardDetailView questionId={mockCueCard.id} />)

    expect(await screen.findByText(mockWord.text)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thêm từ' })).toBeInTheDocument()
  })

  it('has no word tab for an account that may not see words', async () => {
    openAdminPage(Object.values(PERMISSION.QUESTION), { tab: 'words' })
    useCueCard()
    renderScreen(<CueCardDetailView questionId={mockCueCard.id} />)

    expect(
      await screen.findByText(mockPart3Question.content),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('tab', { name: 'Từ vựng' }),
    ).not.toBeInTheDocument()
  })

  it('adds a Part 3 question to this card', async () => {
    useCueCard()
    renderScreen(<CueCardDetailView questionId={mockCueCard.id} />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thêm câu Part 3' }),
    )

    const field = within(await screen.findByRole('dialog')).getByRole(
      'combobox',
      { name: 'Đi kèm cue card' },
    )
    expect(field).toHaveValue(mockCueCard.content)
    expect(field).toBeDisabled()
  })

  it('treats a question that is no cue card as missing', async () => {
    useCueCard(mockPart1Question)
    renderScreen(<CueCardDetailView questionId={mockPart1Question.id} />)

    expect(
      await screen.findByText('Không tìm thấy cue card này'),
    ).toBeInTheDocument()
  })
})
