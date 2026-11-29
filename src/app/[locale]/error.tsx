'use client'

import { Container } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface LocaleErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function LocaleError({
  error,
  reset,
}: Readonly<LocaleErrorProps>) {
  const t = useTranslations('errors')

  return (
    <Container
      className='flex min-h-dvh items-center'
      contentClassName='flex flex-col items-center text-center'
    >
      <div className='bg-destructive/10 text-destructive mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full'>
        <AlertCircle className='size-6' />
      </div>

      <h2 className='mb-2 text-xl font-bold tracking-tight'>
        {t('route_title')}
      </h2>
      <p className='text-muted-foreground mb-4 max-w-md text-sm'>
        {error.message || t('route_fallback')}
      </p>

      {error.digest && (
        <p className='text-muted-foreground mb-6 font-mono text-xs'>
          {t('digest_label')}{' '}
          <span className='text-foreground font-semibold'>{error.digest}</span>
        </p>
      )}

      <div className='flex justify-center gap-3'>
        <Button variant='outline' onClick={() => window.location.reload()}>
          {t('reload')}
        </Button>
        <Button onClick={() => reset()}>{t('retry')}</Button>
      </div>
    </Container>
  )
}
