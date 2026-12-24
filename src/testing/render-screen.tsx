import messages from '@/messages/vi.json'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'

/** Renders a screen with its texts and a fresh cache that does not try twice. */
export function renderScreen(screen: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const view = render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>{screen}</QueryClientProvider>
    </NextIntlClientProvider>,
  )
  return { ...view, queryClient }
}
