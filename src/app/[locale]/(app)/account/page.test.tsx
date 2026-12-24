import { openUrl } from '@/testing/mock-url'
import { renderScreen } from '@/testing/render-screen'
import { screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import AccountPage from './page'

const user = {
  id: 'u1',
  fullName: 'An',
  email: 'an@example.com',
  hasPassword: false,
}

vi.mock('@/hooks/use-auth', () => ({
  default: () => ({ user, setUser: vi.fn() }),
}))
vi.mock('next/navigation', async (original) => {
  const { useMockSearchParams } = await import('@/testing/mock-url')
  return {
    ...(await original<typeof import('next/navigation')>()),
    useSearchParams: useMockSearchParams,
  }
})
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})

const sections = () =>
  within(screen.getByRole('navigation', { name: 'Mục tài khoản' }))

it('[AC25] has seven sections and opens the profile first', () => {
  openUrl('/account')
  renderScreen(<AccountPage />)

  expect(
    sections()
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual([
    'Hồ sơ',
    'Lịch sử credit',
    'Lịch sử thi thử',
    'Thông báo',
    'Giọng đọc',
    'Micro và loa',
    'Mật khẩu',
  ])
  expect(sections().getByRole('link', { current: 'page' })).toHaveTextContent(
    'Hồ sơ',
  )
  expect(screen.getByRole('button', { name: 'Chỉnh sửa' })).toBeInTheDocument()
})

it('[AC25] lets an account of Google add a password', () => {
  openUrl('/account?tab=change-password')
  renderScreen(<AccountPage />)

  expect(
    screen.getByRole('heading', { name: 'Đặt mật khẩu' }),
  ).toBeInTheDocument()
  expect(screen.queryByLabelText('Mật khẩu hiện tại')).toBeNull()
})
