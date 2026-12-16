import { render, screen } from '@testing-library/react'
import { FolderOpen } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { EmptyState } from './empty-state'

describe('EmptyState', () => {
  it('renders default bordered state with title, description, icon, and action', () => {
    const { container } = render(
      <EmptyState
        icon={<FolderOpen data-testid='empty-icon' className='size-5' />}
        title='Chưa có dữ liệu'
        description='Thử điều chỉnh bộ lọc.'
        action={<button type='button'>Tạo mới</button>}
      />,
    )

    expect(screen.getByTestId('empty-icon')).toBeInTheDocument()
    expect(screen.getByText('Chưa có dữ liệu')).toBeInTheDocument()
    expect(screen.getByText('Thử điều chỉnh bộ lọc.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tạo mới' })).toBeInTheDocument()

    const root = container.querySelector('[data-slot="empty"]')
    expect(root).toHaveClass('border-dashed')
  })

  it('renders compact unbordered state when size is sm', () => {
    const { container } = render(
      <EmptyState size='sm' title='Chưa có câu hỏi nào.' />,
    )

    const title = screen.getByText('Chưa có câu hỏi nào.')
    expect(title).toHaveClass('text-sm')

    const root = container.querySelector('[data-slot="empty"]')
    expect(root).not.toHaveClass('border')
  })
})
