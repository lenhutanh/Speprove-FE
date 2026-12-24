import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RegisterPage from './page'

const { navigate, signInWithGoogle } = vi.hoisted(() => ({
  navigate: vi.fn(),
  signInWithGoogle: vi.fn(),
}))

vi.mock('@/hooks', async (original) => ({
  ...(await original<typeof import('@/hooks')>()),
  useNavigate: () => navigate,
}))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})
vi.mock('@/utils/google-sign-in.util', () => ({ signInWithGoogle }))

async function signUp(email: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Họ tên'), 'An')
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Mật khẩu'), 'matkhau123')
  await user.type(screen.getByLabelText('Nhập lại mật khẩu'), 'matkhau123')
  await user.click(screen.getByRole('button', { name: 'Tạo tài khoản' }))
}

describe('RegisterPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('opens the code page with the whole email, also when it has a plus sign', async () => {
    server.use(
      http.post('*/v1/auth/register', () =>
        HttpResponse.json({ success: true, data: { cooldownSeconds: 60 } }),
      ),
    )
    renderScreen(<RegisterPage />)
    await signUp('an+ielts@example.com')

    await waitFor(() => expect(navigate).toHaveBeenCalled())
    const [path, query] = navigate.mock.calls[0][0].split('?')
    expect(path).toBe('/verify-otp')
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      email: 'an+ielts@example.com',
      target: 'verify-register',
    })
  })

  it('leads to the sign-in page when the email has an account', async () => {
    server.use(
      http.post('*/v1/auth/register', () =>
        HttpResponse.json(
          { success: false, message: 'Email exists', errorCode: 'RES_002' },
          { status: 409 },
        ),
      ),
    )
    renderScreen(<RegisterPage />)
    await signUp('an@example.com')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Email này đã có tài khoản')
    expect(
      within(alert).getByRole('link', { name: 'Đăng nhập' }),
    ).toHaveAttribute('href', '/login')
    expect(navigate).not.toHaveBeenCalled()
  })

  it('signs up with Google', async () => {
    renderScreen(<RegisterPage />)
    await userEvent.click(
      screen.getByRole('button', { name: 'Tiếp tục với Google' }),
    )
    expect(signInWithGoogle).toHaveBeenCalled()
  })
})
