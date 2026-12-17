import {
  BreadcrumbLabelProvider,
  useBreadcrumbLabel,
} from '@/components/layout/breadcrumb-label'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminBreadcrumb } from './admin-breadcrumb'

let pathname = '/admin'

vi.mock('@/i18n/navigation', () => ({
  usePathname: () => pathname,
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))

function Page({ label }: { label?: string }) {
  useBreadcrumbLabel(label)
  return null
}

const renderAt = (path: string, label?: string) => {
  pathname = path
  return render(
    <BreadcrumbLabelProvider>
      <AdminBreadcrumb />
      <Page label={label} />
    </BreadcrumbLabelProvider>,
  )
}

describe('AdminBreadcrumb', () => {
  beforeEach(() => {
    pathname = '/admin'
  })

  it('shows only the dashboard name on the dashboard', () => {
    const { container } = renderAt('/admin')

    expect(screen.getByText('Dashboard')).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(container.querySelectorAll('a')).toHaveLength(0)
  })

  it('shows the section, with a link to the admin home, on a list page', () => {
    renderAt('/admin/topics')

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/admin',
    )
    expect(screen.getByText('Chủ đề')).toHaveAttribute('aria-current', 'page')
  })

  it('links the section to the plain list and ends with the label of the page', () => {
    renderAt('/admin/topics/abc', 'Hometown')

    expect(screen.getByRole('link', { name: 'Chủ đề' })).toHaveAttribute(
      'href',
      '/admin/topics',
    )
    expect(screen.getByText('Hometown')).toBeInTheDocument()
  })

  it('shows only the section, as the current page, until the page has a label', () => {
    const { container } = renderAt('/admin/questions/abc')

    expect(screen.getByText('Câu hỏi')).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByText('...')).not.toBeInTheDocument()
    expect(container.querySelectorAll('a')).toHaveLength(1)
  })

  it('names the pages that are not in the menu', () => {
    renderAt('/admin/account')
    expect(screen.getByText('Tài khoản')).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('names the notifications page too, and ignores a label it was not asked for', () => {
    renderAt('/admin/notifications', 'Ignored')

    expect(screen.getByText('Thông báo')).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.queryByText('Ignored')).not.toBeInTheDocument()
  })

  it('does not match a section by a shared prefix', () => {
    renderAt('/admin/topicsx')

    expect(screen.getByText('Dashboard')).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
