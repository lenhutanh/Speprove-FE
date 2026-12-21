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
      bonusPercent: 0,
      points: 100,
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

  it('[AC3] shows the bonus percentage when the package has one', () => {
    render(
      <PackageCard
        pkg={{ id: 'pkg-2', amount: 100000, bonusPercent: 20, points: 1200 }}
        selected={false}
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByText('+20%')).toBeInTheDocument()
    expect(screen.getByText('1200')).toBeInTheDocument()
  })

  it('[AC3] shows no label when the bonus is 0', () => {
    render(
      <PackageCard
        pkg={{ id: 'pkg-1', amount: 50000, bonusPercent: 0, points: 500 }}
        selected={false}
        onSelect={vi.fn()}
      />,
    )

    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })
})
