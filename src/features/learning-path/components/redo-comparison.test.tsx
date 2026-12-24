import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RedoComparison from './redo-comparison'

const FIRST = {
  overall: 5,
  fluency: 4.5,
  lexical: 5.5,
  grammar: 5,
  pronunciation: 5,
}

describe('RedoComparison', () => {
  it('[AC31] puts the first and the new result of the question side by side', () => {
    render(
      <RedoComparison
        first={FIRST}
        latest={{ ...FIRST, overall: 5.5, fluency: 5.5, grammar: 5.5 }}
      />,
    )

    expect(
      screen.getByRole('heading', { name: 'Lần này hơn lần trước 0.5 band' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Trôi chảy và mạch lạc tăng nhiều nhất, từ 4.5 lên 5.5.',
      ),
    ).toBeInTheDocument()

    const row = screen.getByText('Cả câu').parentElement!
    const [first, latest] = within(row).getAllByRole('img', { name: /Band/ })
    expect(first).toHaveTextContent('5.0')
    expect(latest).toHaveTextContent('5.5')
  })

  it.each([
    [5, 'Lần này bằng điểm lần trước'],
    [4.5, 'Lần này thấp hơn lần trước 0.5 band'],
  ])('[AC31] is honest when the new result is %s', (overall, title) => {
    render(<RedoComparison first={FIRST} latest={{ ...FIRST, overall }} />)

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.queryByText(/tăng nhiều nhất/)).toBeNull()
  })
})
