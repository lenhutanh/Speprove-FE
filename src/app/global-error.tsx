'use client'

import { routing } from '@/i18n/routing'

interface GlobalErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({
  error,
  reset,
}: Readonly<GlobalErrorProps>) {
  return (
    <html lang={routing.defaultLocale}>
      <body className='bg-background text-foreground flex min-h-screen flex-col items-center justify-center p-4 antialiased'>
        <div className='bg-card w-full max-w-md rounded-xl border p-8 text-center shadow-sm'>
          <h1 className='mb-2 text-2xl font-bold tracking-tight'>
            Lỗi hệ thống nghiêm trọng
          </h1>
          <p className='text-muted-foreground mb-6 text-sm'>
            {error.message ||
              'Ứng dụng gặp sự cố không mong muốn. Vui lòng thử khôi phục lại.'}
          </p>
          <button
            type='button'
            onClick={() => reset()}
            className='bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium transition-colors'
          >
            Khôi phục ứng dụng
          </button>
        </div>
      </body>
    </html>
  )
}
