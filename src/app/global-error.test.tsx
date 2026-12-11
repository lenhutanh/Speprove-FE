import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import GlobalError from './global-error'

describe('[AC4, AC7] GlobalError', () => {
  it('renders GlobalError fallback and triggers reset', () => {
    const reset = vi.fn()
    render(
      <GlobalError error={new Error('Fatal layout crash')} reset={reset} />,
    )

    expect(screen.getByText('Fatal layout crash')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Khôi phục ứng dụng' }))
    expect(reset).toHaveBeenCalledTimes(1)
  })
})
