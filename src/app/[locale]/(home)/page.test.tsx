import envConfig from '@/config/env'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import LandingPage from './page'

vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})

const answerProfile = (data: object | null) =>
  server.use(
    http.get('*/v1/account/me', () =>
      data
        ? HttpResponse.json({ success: true, data })
        : HttpResponse.json({ success: false }, { status: 401 }),
    ),
  )

describe('[AC26] LandingPage', () => {
  it('leads a guest to the sign-up page and to the open pages', async () => {
    answerProfile(null)
    renderScreen(<LandingPage />)

    for (const name of ['Tạo lộ trình miễn phí', 'Bắt đầu đoạn đầu tiên']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute(
        'href',
        '/register',
      )
    }
    expect(
      screen.getByRole('link', { name: 'Xem các chủ đề' }),
    ).toHaveAttribute('href', '/forecast')
    expect(
      screen.getByRole('link', { name: 'Xem các phòng đang mở' }),
    ).toHaveAttribute('href', '/voice-rooms')
  })

  it('leads a learner to the path', async () => {
    answerProfile({ id: 'u1', email: 'an@example.com' })
    renderScreen(<LandingPage />)

    const links = await screen.findAllByRole('link', {
      name: 'Mở lộ trình của mình',
    })
    expect(links).toHaveLength(2)
    expect(links[0]).toHaveAttribute('href', '/learning-path')
  })

  it('marks the mistakes of the criterion that is pressed', async () => {
    answerProfile(null)
    renderScreen(<LandingPage />)
    expect(
      screen.getByText('enjoy to listen', { selector: 'mark' }),
    ).toBeVisible()

    await userEvent.click(screen.getByRole('radio', { name: /Từ vựng/ }))

    expect(screen.getByText('hear music', { selector: 'mark' })).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent('listen to music')
    expect(
      screen.queryByText('enjoy to listen', { selector: 'mark' }),
    ).not.toBeInTheDocument()
  })

  it('reads the prices from the system', async () => {
    answerProfile(null)
    renderScreen(<LandingPage />)

    const cueCard = (await screen.findByText('Một cue card Part 2')).closest(
      'li',
    )!
    expect(within(cueCard).getByText('20')).toBeVisible()
    const pack = (await screen.findByText(/100\.000/)).closest('li')!
    expect(within(pack).getByText('1.200')).toBeVisible()
    expect(within(pack).getByText('tặng thêm 20%')).toBeVisible()
  })

  it('offers to load the prices again when they fail', async () => {
    answerProfile(null)
    server.use(
      http.get('*/v1/pricing', () =>
        HttpResponse.json({ success: false }, { status: 500 }),
      ),
    )
    renderScreen(<LandingPage />)

    expect(await screen.findByText('Chưa tải được bảng giá')).toBeVisible()
    expect(await screen.findByText('Nạp credit')).toBeVisible()
  })

  it('shows the Android APK link on hero when configured', () => {
    const previous = envConfig.NEXT_PUBLIC_ANDROID_APK_URL
    envConfig.NEXT_PUBLIC_ANDROID_APK_URL = 'https://example.com/Speprove.apk'
    try {
      answerProfile(null)
      renderScreen(<LandingPage />)

      expect(
        screen.getByRole('link', { name: 'Tải bản Android (APK)' }),
      ).toHaveAttribute('href', 'https://example.com/Speprove.apk')
    } finally {
      envConfig.NEXT_PUBLIC_ANDROID_APK_URL = previous
    }
  })
})
