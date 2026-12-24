import messages from '@/messages/vi.json'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import VerifyOtpPage from './page'

const navigate = vi.fn()
const setUser = vi.fn()

vi.mock('@/hooks', () => ({
  useNavigate: () => navigate,
  useAuth: () => ({ setUser }),
}))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useSearchParams: () =>
    new URLSearchParams({ email: 'an@example.com', target: 'verify-register' }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  document.elementFromPoint = vi.fn(() => null)
})

async function submitOtp() {
  render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={new QueryClient()}>
        <VerifyOtpPage />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
  const user = userEvent.setup()
  await user.type(screen.getByRole('textbox'), '123456')
  await user.click(screen.getByRole('button', { name: messages.common.verify }))
}

describe('VerifyOtpPage after sign-up', () => {
  beforeEach(() => vi.clearAllMocks())

  it('loads the profile of the new session and opens the learning path, not the login page', async () => {
    const profile = { id: 'u1', email: 'an@example.com' }
    server.use(
      http.post('*/v1/auth/verify-register', () =>
        HttpResponse.json({ success: true, message: 'Đã tạo tài khoản' }),
      ),
      http.get('*/v1/account/me', () =>
        HttpResponse.json({ success: true, data: profile }),
      ),
    )

    await submitOtp()

    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/learning-path'))
    expect(setUser).toHaveBeenCalledWith(profile)
    expect(navigate).not.toHaveBeenCalledWith('/login')
  })

  it('stays on the page when the OTP is wrong', async () => {
    const me = vi.fn()
    server.use(
      http.post('*/v1/auth/verify-register', () =>
        HttpResponse.json(
          { success: false, message: 'OTP is invalid or has expired' },
          { status: 400 },
        ),
      ),
      http.get('*/v1/account/me', () => {
        me()
        return HttpResponse.json({ success: false }, { status: 401 })
      }),
    )

    await submitOtp()

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: messages.common.verify }),
      ).toBeEnabled(),
    )
    expect(navigate).not.toHaveBeenCalled()
    expect(me).not.toHaveBeenCalled()
  })
})
