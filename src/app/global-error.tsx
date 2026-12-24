'use client'

import { RoadClosed } from '@/components/shared/road-closed'
import { Button } from '@/components/ui/button'
import { routing } from '@/i18n/routing'
import { logger } from '@/lib/logger'
import { useEffect } from 'react'
import './globals.css'

interface GlobalErrorProps {
  error: Error & { digest?: string }
}

export default function GlobalError({ error }: Readonly<GlobalErrorProps>) {
  useEffect(() => {
    logger.error('GlobalError boundary caught:', error)
  }, [error])

  return (
    <html lang={routing.defaultLocale}>
      <body className='antialiased'>
        <RoadClosed
          title='Speprove đang trục trặc'
          description='Lỗi ở phía mình, không phải do bạn. Tải lại giúp mình, thường là được ngay.'
          action={
            <Button size='xl' onClick={() => window.location.reload()}>
              Tải lại trang
            </Button>
          }
          note={error.digest && `Mã lỗi: ${error.digest}`}
        />
      </body>
    </html>
  )
}
