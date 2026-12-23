import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BandScore } from './band-score'

describe('BandScore', () => {
  it.each([
    [7.5, 'text-band-high', 'Band 7.5, rất tốt'],
    [6, 'text-band-high', 'Band 6.0, khá vững'],
    [5.5, 'text-band-mid', 'Band 5.5, đang tiến bộ'],
    [4.5, 'text-band-low', 'Band 4.5, cần luyện thêm'],
  ])('colours band %s by its level', (value, color, label) => {
    render(<BandScore value={value} />)
    const score = screen.getByRole('img', { name: label })
    expect(score.className).toContain(color)
    expect(score.className).not.toContain('bg-')
  })

  it('does not show a missing band as zero', () => {
    render(<BandScore value={null} />)
    expect(screen.getByRole('img', { name: 'Chưa có điểm' }).textContent).toBe(
      '–',
    )
  })
})
