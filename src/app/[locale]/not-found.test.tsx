import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import LocaleNotFound from './not-found'

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

vi.mock('next-intl/server', () => ({
  getTranslations: async () => (key: string) => key,
}))

describe('[AC4, AC7] LocaleNotFound', () => {
  it('renders localized 404 page with home link', async () => {
    const ui = await LocaleNotFound()
    render(ui)

    expect(screen.getByText('404')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'back_home' }).getAttribute('href'),
    ).toBe('/')
  })
})
