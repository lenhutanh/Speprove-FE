import messages from '@/messages/vi.json'
import { mockPricing } from '@/testing/fixtures/billing'
import { server } from '@/testing/server'
import type { ForecastQuestionType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import PracticeLeft from './practice-left'

vi.mock('@/components/shared/audio-player', () => ({
  AudioPlayer: () => null,
}))
vi.mock('@/components/shared/scrollable-tabs-list', async () => {
  const { TabsList } = await import('@/components/ui/tabs')
  return {
    ScrollableTabsList: ({ children }: { children: ReactNode }) => (
      <TabsList>{children}</TabsList>
    ),
  }
})
vi.mock('@/features/practice/components/practice/practice-history', () => ({
  default: () => null,
}))
vi.mock('@/features/practice/components/practice/vocabulary-tab', () => ({
  default: () => null,
}))

const question = (part: 1 | 2 | 3): ForecastQuestionType =>
  ({
    id: 'fq-1',
    forecast: { id: 'f-1' },
    questionId: 'q-1',
    order: 1,
    content: 'Do you work or study?',
    part,
    ...(part === 2 ? { category: 'PERSON', bulletPoints: [] } : {}),
  }) as ForecastQuestionType

function renderLeft(part: 1 | 2 | 3) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider locale='vi' messages={messages}>
        <PracticeLeft
          question={question(part)}
          active='question'
          onActiveChange={vi.fn()}
          refreshSignal={0}
        />
      </NextIntlClientProvider>
    </QueryClientProvider>,
  )
}

const badge = () => screen.queryByAltText('Points')

describe('PracticeLeft price badge', () => {
  it.each([
    [1, '5'],
    [2, '20'],
    [3, '10'],
  ] as const)(
    '[AC7] shows the practice price of part %s from the API',
    async (part, points) => {
      renderLeft(part)

      expect(await screen.findByText(points)).toBeInTheDocument()
      expect(badge()).toBeInTheDocument()
    },
  )

  it('[AC7] follows the price the API answers, not a value in the code', async () => {
    server.use(
      http.get('*/v1/pricing', () =>
        HttpResponse.json({
          success: true,
          data: mockPricing.map((rule) =>
            rule.type === 'PRACTICE' && rule.part === 2
              ? { ...rule, points: 33 }
              : rule,
          ),
        }),
      ),
    )

    renderLeft(2)

    expect(await screen.findByText('33')).toBeInTheDocument()
    expect(screen.queryByText('20')).not.toBeInTheDocument()
  })

  it('[AC8] shows no price and no zero while the prices are loading', () => {
    renderLeft(2)

    expect(badge()).not.toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('[AC8] shows no price when the request fails', async () => {
    server.use(
      http.get('*/v1/pricing', () =>
        HttpResponse.json({ success: false, message: 'boom' }, { status: 500 }),
      ),
    )

    renderLeft(2)

    await waitFor(() =>
      expect(screen.getByText('Do you work or study?')).toBeInTheDocument(),
    )
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(badge()).not.toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('[AC8] shows no price for a part without a rule', async () => {
    server.use(
      http.get('*/v1/pricing', () =>
        HttpResponse.json({
          success: true,
          data: mockPricing.filter(
            (rule) => !(rule.type === 'PRACTICE' && rule.part === 3),
          ),
        }),
      ),
    )

    renderLeft(3)

    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(badge()).not.toBeInTheDocument()
  })
})
