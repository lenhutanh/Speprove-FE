import {
  BreadcrumbLabelProvider,
  useBreadcrumbLabelValue,
} from '@/components/layout/breadcrumb-label'
import messages from '@/messages/vi.json'
import {
  mockCueCard,
  mockPart1Question,
  mockPart3Question,
  mockTopics,
} from '@/testing/fixtures/question-bank'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  QUESTION_PERMISSION,
  TOPIC_PERMISSION,
} from '../../question-bank.constants'
import { QuestionScopeView } from './question-scope-view'

const permissions = new Set<string>()

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission?: string) => !permission || permissions.has(permission),
  }),
  useQueryParams: () => ({ paramsObj: {}, setQueryParams: vi.fn() }),
  useDebounce: (value: unknown) => value,
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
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
})

function Label() {
  return <span data-testid='crumb'>{useBreadcrumbLabelValue()}</span>
}

function renderView(kind: 'topic' | 'cue-card', id: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <BreadcrumbLabelProvider>
          <Label />
          <QuestionScopeView kind={kind} id={id} />
        </BreadcrumbLabelProvider>
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

describe('QuestionScopeView', () => {
  beforeEach(() => {
    permissions.clear()
    permissions.add(QUESTION_PERMISSION.CREATE)
    permissions.add(QUESTION_PERMISSION.LIST)
    permissions.add(TOPIC_PERMISSION.LIST)
  })

  it('shows the topic, its status and its Part 1 questions, and names it in the breadcrumb', async () => {
    const asked = vi.fn()
    server.use(
      http.get('*/v1/topic/:id', () =>
        HttpResponse.json({ success: true, data: mockTopics[0] }),
      ),
      http.get('*/v1/question', ({ request }) => {
        asked(new URL(request.url).searchParams.get('topicId'))
        return HttpResponse.json({ success: true, data: [mockPart1Question] })
      }),
    )

    renderView('topic', mockTopics[0].id)

    expect(
      await screen.findByRole('heading', { name: 'Hometown' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(mockPart1Question.content),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Hoạt động').length).toBeGreaterThan(0)
    expect(screen.getByTestId('crumb')).toHaveTextContent('Hometown')
    expect(asked).toHaveBeenCalledWith(mockTopics[0].id)
  })

  it('shows a draft topic, and does not let questions be added to it yet', async () => {
    server.use(
      http.get('*/v1/topic/:id', () =>
        HttpResponse.json({
          success: true,
          data: { ...mockTopics[0], status: 'DRAFT' },
        }),
      ),
      http.get('*/v1/question', () =>
        HttpResponse.json({ success: true, data: [] }),
      ),
    )

    renderView('topic', mockTopics[0].id)

    expect((await screen.findAllByText('Bản nháp')).length).toBeGreaterThan(0)
    expect(
      await screen.findByRole('button', { name: /Thêm câu hỏi/ }),
    ).toBeDisabled()
  })

  it('shows the cue card and its Part 3 questions', async () => {
    const asked = vi.fn()
    server.use(
      http.get('*/v1/question/:id', () =>
        HttpResponse.json({ success: true, data: mockCueCard }),
      ),
      http.get('*/v1/question', ({ request }) => {
        asked(new URL(request.url).searchParams.get('parentId'))
        return HttpResponse.json({ success: true, data: [mockPart3Question] })
      }),
    )

    renderView('cue-card', mockCueCard.id)

    expect(
      await screen.findByRole('heading', { name: mockCueCard.content }),
    ).toBeInTheDocument()
    expect(
      await screen.findByText(mockPart3Question.content),
    ).toBeInTheDocument()
    expect(asked).toHaveBeenCalledWith(mockCueCard.id)
  })

  it('says the topic is missing, and names it so in the breadcrumb', async () => {
    server.use(
      http.get('*/v1/topic/:id', () =>
        HttpResponse.json({ success: false }, { status: 404 }),
      ),
    )

    renderView('topic', mockTopics[0].id)

    expect(await screen.findByText('Không tìm thấy chủ đề')).toBeInTheDocument()
    expect(screen.getByTestId('crumb')).toHaveTextContent(
      'Không tìm thấy chủ đề',
    )
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('treats a question that is not a cue card as missing', async () => {
    server.use(
      http.get('*/v1/question/:id', () =>
        HttpResponse.json({ success: true, data: mockPart1Question }),
      ),
    )

    renderView('cue-card', mockPart1Question.id)

    expect(
      await screen.findByText('Không tìm thấy cue card'),
    ).toBeInTheDocument()
  })
})
