import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { QuestionRow } from './question-row'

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

  it('renders as a link when href is provided', () => {
    render(
      <QuestionRow
        index={1}
        content='Describe a book you enjoyed'
        href='/forecast/f1/cue-card/c1'
      />,
    )

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/forecast/f1/cue-card/c1')
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('Describe a book you enjoyed')).toBeInTheDocument()
  })
})
