'use client'

import { OfflinePage } from '@/components/shared/offline-page'
import { RoadClosed } from '@/components/shared/road-closed'
import { Button } from '@/components/ui/button'
import { logger } from '@/lib/logger'
import { useEffect } from 'react'

interface LocaleErrorProps {
  error: Error & { digest?: string }
}

export default function LocaleError({ error }: Readonly<LocaleErrorProps>) {
  useEffect(() => {
    logger.error('Page error:', error)
  }, [error])

  if (!navigator.onLine) return <OfflinePage />

  return (
    <RoadClosed
      title='Trang này đang trục trặc'
      description='Lỗi ở phía mình, không phải do bạn. Tải lại giúp mình, thường là được ngay.'
      action={
        <Button size='xl' onClick={() => window.location.reload()}>
          Tải lại trang
        </Button>
      }
      note={error.digest && `Mã lỗi: ${error.digest}`}
    />
  )
}
