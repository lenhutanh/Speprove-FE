import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { PackageCard } from './package-card'

describe('PackageCard', () => {
  it('[AC2] renders amount and points with id and passes accessibility checks', async () => {
    const onSelect = vi.fn()
    const pkg = {
      id: 'pkg-1',
      amount: 50000,
      points: 100,
      isActive: true,
    }

    const { container } = render(
      <PackageCard pkg={pkg} selected={false} onSelect={onSelect} />,
    )

    expect(screen.getByText('50.000đ')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button'))
    expect(onSelect).toHaveBeenCalledWith(pkg)

    const results = await axe(container)
    expect(results.violations).toHaveLength(0)
  })
})
