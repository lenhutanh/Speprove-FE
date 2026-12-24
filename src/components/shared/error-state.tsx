'use client'

import { Button } from '@/components/ui/button'

interface ErrorStateProps {
  title: string
  description?: string
  onRetry?: () => void
}

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  return (
    <div className='bg-card border-border flex flex-col items-center gap-3 rounded-xl border p-8 text-center'>
      <p className='text-destructive text-sm font-medium'>{title}</p>
      {description && (
        <p className='text-muted-foreground text-sm'>{description}</p>
      )}
      {onRetry && (
        <Button onClick={onRetry} variant='outline' size='sm'>
          Thử lại
        </Button>
      )}
    </div>
  )
}
