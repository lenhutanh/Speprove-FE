import messages from '@/messages/vi.json'
import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it, vi } from 'vitest'
import VocabularyTab from './vocabulary-tab'

vi.mock(
  '@/features/learning-path/components/practice/finish-words-button',
  () => ({ default: () => null }),
)
vi.mock('@/features/vocabulary/vocabulary.query', () => ({
  useGetVocabularyQuery: () => ({ data: { data: [] }, isLoading: false }),
}))

describe('VocabularyTab', () => {
  it('[AC26] keeps three level tabs labelled with their CEFR range', () => {
    render(
      <NextIntlClientProvider locale='vi' messages={messages}>
        <VocabularyTab questionId='q1' />
      </NextIntlClientProvider>,
    )

    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Cơ bản (A1–A2)',
      'Trung cấp (B1–B2)',
      'Nâng cao (C1–C2)',
    ])
  })
})
