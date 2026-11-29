import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import LocaleNotFound from './[locale]/not-found'
import GlobalError from './global-error'
import robots from './robots'
import sitemap from './sitemap'

vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

vi.mock('next-intl/server', () => ({
  getTranslations: async () => (key: string) => key,
}))

describe('[AC4, AC7] SEO routes and root boundaries', () => {
  it('generates robots.txt rules and sitemap URLs from envConfig', () => {
    const robotsConfig = robots()
    expect(robotsConfig.sitemap).toMatch(/\/sitemap\.xml$/)
    expect(robotsConfig.rules).toBeTruthy()

    const entries = sitemap()
    expect(entries.length).toBeGreaterThanOrEqual(4)
    expect(entries[0].priority).toBe(1)
  })

  it('renders GlobalError fallback and triggers reset', () => {
    const reset = vi.fn()
    render(
      <GlobalError error={new Error('Fatal layout crash')} reset={reset} />,
    )

    expect(screen.getByText('Fatal layout crash')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Khôi phục ứng dụng' }))
    expect(reset).toHaveBeenCalledTimes(1)
  })

  it('renders localized 404 page with home link', async () => {
    const ui = await LocaleNotFound()
    render(ui)

    expect(screen.getByText('404')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'back_home' }).getAttribute('href'),
    ).toBe('/')
  })
})
