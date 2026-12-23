import { StageSteps } from '@/features/practice/components/practice/stage-steps'
import messages from '@/messages/vi.json'
import { render, screen, within } from '@testing-library/react'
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
    expect(screen.getByText(messages.practice.stage.PRONUNCIATION)).toBeTruthy()
    expect(screen.getByText(messages.practice.stage.JUDGE)).toBeTruthy()
  })

  it('ticks the steps that are over and points at the one that runs', () => {
    render(
      <NextIntlClientProvider locale='vi' messages={messages}>
        <StageSteps
          stages={[
            { name: 'ASR', status: 'DONE' },
            { name: 'PRONUNCIATION', status: 'RUNNING' },
            { name: 'JUDGE', status: 'PENDING' },
          ]}
        />
      </NextIntlClientProvider>,
    )

    const steps = screen.getAllByRole('listitem')
    expect(within(steps[0]).getByLabelText('Xong')).toBeInTheDocument()
    expect(steps[1]).toHaveAttribute('aria-current', 'step')
    expect(steps[2]).not.toHaveAttribute('aria-current')
  })
})
