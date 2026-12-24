import { FORECAST_STATUS } from '@/constants'
import type { ForecastType } from '@/types'
import { formatDate } from '@/utils'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ForecastHeader } from './forecast-header'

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

const sampleForecast: ForecastType = {
  id: 'f1',
  name: 'Forecast Quý 2 - 2026',
  slug: 'forecast-quy-2-2026',
  quarter: 2,
  year: 2026,
  status: FORECAST_STATUS.DRAFT,
  validFrom: '2026-04-01T00:00:00.000Z',
  validTo: '2026-06-30T00:00:00.000Z',
  description: 'Bộ đề dự đoán IELTS Speaking Quý 2',
  thumbnail: null,
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
}

describe('ForecastHeader', () => {
  it('renders forecast title, quarter/year, valid range, description, and badge', () => {
    render(
      <ForecastHeader
        forecast={sampleForecast}
        badge={<span>Bản nháp</span>}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Forecast Quý 2 - 2026' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Bản nháp')).toBeInTheDocument()
    expect(screen.getByText('Quý 2 / 2026')).toBeInTheDocument()
    expect(
      screen.getByText(
        `${formatDate(sampleForecast.validFrom)} – ${formatDate(sampleForecast.validTo)}`,
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Bộ đề dự đoán IELTS Speaking Quý 2'),
    ).toBeInTheDocument()
  })

  it('omits date range and description when not provided', () => {
    render(
      <ForecastHeader
        forecast={{
          ...sampleForecast,
          validFrom: '',
          validTo: '',
          description: null,
        }}
      />,
    )

    expect(screen.getByText('Quý 2 / 2026')).toBeInTheDocument()
    expect(
      screen.queryByText('Bộ đề dự đoán IELTS Speaking Quý 2'),
    ).not.toBeInTheDocument()
  })
})
