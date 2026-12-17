import { StageSteps } from '@/features/practice/components/practice/stage-steps'
import messages from '@/messages/vi.json'
import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'

describe('StageSteps', () => {
  it('[AC11] shows the three steps even before any stage arrives', () => {
    render(
      <NextIntlClientProvider locale='vi' messages={messages}>
        <StageSteps />
      </NextIntlClientProvider>,
    )

    expect(screen.getByText(messages.practice.stage.ASR)).toBeTruthy()
    expect(screen.getByText(messages.practice.stage.AZURE)).toBeTruthy()
    expect(screen.getByText(messages.practice.stage.JUDGE)).toBeTruthy()
  })
})
