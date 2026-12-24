import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import GlobalError from './global-error'

describe('[AC4, AC7] GlobalError', () => {
  it('offers a reload and hides the technical text', () => {
    render(<GlobalError error={new Error('Fatal layout crash')} />)

    expect(
      screen.getByRole('heading', { name: 'Speprove đang trục trặc' }),
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Tải lại trang' })).toBeVisible()
    expect(screen.queryByText('Fatal layout crash')).not.toBeInTheDocument()
  })
})
