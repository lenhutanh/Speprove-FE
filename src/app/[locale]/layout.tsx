import SessionGate from '@/components/layout/session-gate'
import WorkspaceGate from '@/components/layout/workspace-gate'
import { QueryProvider, ThemeProvider } from '@/components/providers'
import { SocketProvider } from '@/components/providers/socket-provider'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import envConfig from '@/config/env'
import LearningPathSync from '@/features/learning-path/components/learning-path-sync'
import OnboardingGate from '@/features/learning-path/components/onboarding/onboarding-gate'
import NotificationSync from '@/features/notification/components/notification-sync'
import VoiceSync from '@/features/voice/components/voice-sync'
import { routing } from '@/i18n/routing'
import type { Metadata } from 'next'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { Geist, Geist_Mono } from 'next/font/google'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin', 'vietnamese'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin', 'vietnamese'],
})

export const metadata: Metadata = {
  metadataBase: new URL(envConfig.NEXT_PUBLIC_URL),
  title: {
    default: 'Speprove: luyện IELTS Speaking theo lộ trình của bạn',
    template: '%s | Speprove',
  },
  description:
    'Speprove đo trình độ của bạn, xếp bài vào những ngày bạn rảnh, chấm từng câu trả lời và chỉ ra chỗ cần sửa.',
  openGraph: {
    type: 'website',
    siteName: 'Speprove',
    title: 'Speprove: luyện IELTS Speaking theo lộ trình của bạn',
    description:
      'Đi từng đoạn ngắn tới band Speaking bạn cần, có chấm điểm từng câu trả lời.',
  },
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  // Enable static rendering
  setRequestLocale(locale)

  const messages = await getMessages()

  return (
    <html
      suppressHydrationWarning
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className='antialiased'>
        <NextIntlClientProvider messages={messages}>
          <QueryProvider>
            <ThemeProvider
              attribute='class'
              defaultTheme='light'
              enableSystem
              disableTransitionOnChange
            >
              <SocketProvider>
                <VoiceSync />
                <NotificationSync />
                <LearningPathSync />
                <TooltipProvider>
                  {/* Outside Suspense, so it already listens when the first request fails */}
                  <SessionGate>
                    <Suspense>
                      <WorkspaceGate>
                        <OnboardingGate>{children}</OnboardingGate>
                      </WorkspaceGate>
                    </Suspense>
                  </SessionGate>
                  {/* On phones the bottom of the page holds a bar */}
                  <Toaster
                    position='bottom-right'
                    mobileOffset={{ bottom: 96 }}
                    richColors
                    closeButton
                  />
                </TooltipProvider>
              </SocketProvider>
            </ThemeProvider>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
