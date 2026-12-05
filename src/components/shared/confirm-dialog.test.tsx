import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { ConfirmDialog } from './confirm-dialog'

describe('ConfirmDialog', () => {
  it('renders title, description, and invokes confirm and cancel callbacks', () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()

    render(
      <ConfirmDialog
        open
        onOpenChange={vi.fn()}
        title='Delete item'
        description='Are you sure you want to delete this item?'
        confirmLabel='Delete'
        cancelLabel='Cancel'
        variant='destructive'
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    )

    expect(screen.getByText('Delete item')).toBeInTheDocument()
    expect(
      screen.getByText('Are you sure you want to delete this item?'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('has no accessibility violations when open', async () => {
    const { baseElement } = render(
      <ConfirmDialog
        open
        onOpenChange={vi.fn()}
        title='Confirm action'
        description='Proceed with this action?'
        confirmLabel='Confirm'
        cancelLabel='Cancel'
        onConfirm={vi.fn()}
      />,
    )

    const results = await axe(baseElement)
    expect(results.violations).toEqual([])
  })
})
