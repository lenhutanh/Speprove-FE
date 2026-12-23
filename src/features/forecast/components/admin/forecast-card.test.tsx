import { FORECAST_STATUS } from '@/constants'
import type { ForecastType } from '@/types'
import { formatDate } from '@/utils'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { ForecastCard } from './forecast-card'

vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    className,
  }: {
    src: string
    alt: string
    className?: string
  }) => <img src={src} alt={alt} className={className} />,
}))

vi.mock('@/i18n/navigation', () => ({
  Link: ({
    href,
    children,
    className,
  }: {
    href: string
    children: ReactNode
    className?: string
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}))

const baseForecast: ForecastType = {
  id: 'f1',
  name: 'Forecast Quý 1 - 2026',
  slug: 'forecast-quy-1-2026',
  quarter: 1,
  year: 2026,
  status: FORECAST_STATUS.PUBLISHED,
  validFrom: '2026-01-01T00:00:00.000Z',
  validTo: '2026-03-31T00:00:00.000Z',
  thumbnail: 'https://cdn.example/forecast.png',
  description: 'Should not render on card',
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
}

describe('ForecastCard', () => {
  it('renders title, date range, thumbnail, link href, and optional badge', () => {
    render(
      <ForecastCard
        forecast={baseForecast}
        href='/admin/forecasts/f1'
        badge={<span>Đang phát hành</span>}
      />,
    )

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/admin/forecasts/f1')
    expect(screen.getByText('Forecast Quý 1 - 2026')).toBeInTheDocument()
    expect(screen.getByText('Đang phát hành')).toBeInTheDocument()
    expect(
      screen.getByText(
        `${formatDate(baseForecast.validFrom)} – ${formatDate(baseForecast.validTo)}`,
      ),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('Should not render on card'),
    ).not.toBeInTheDocument()

    const img = screen.getByRole('img', { name: 'Forecast Quý 1 - 2026' })
    expect(img).toHaveAttribute('src', 'https://cdn.example/forecast.png')
  })

  it('falls back to quarter/year label and default image when dates and thumbnail are missing', () => {
    render(
      <ForecastCard
        forecast={{
          ...baseForecast,
          thumbnail: null,
          validFrom: '',
          validTo: '',
        }}
        href='/forecast/forecast-quy-1-2026.f1'
      />,
    )

    expect(screen.getByText('Quý 1 / 2026')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Forecast Quý 1 - 2026' }),
    ).toBeInTheDocument()
  })
})
