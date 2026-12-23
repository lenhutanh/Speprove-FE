import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { QuestionRow } from './question-row'

describe('QuestionRow', () => {
  it('renders index badge, question content, and trailing element as static row', () => {
    render(
      <QuestionRow
        index={3}
        content='Do you like reading books?'
        trailing={<button type='button'>Delete</button>}
      />,
    )

    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('Do you like reading books?')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
