'use client'

import { Button } from '@/components/ui/button'
import { cn } from 'cn'
import { Copy } from 'lucide-react'
import type { ReactNode } from 'react'

interface InfoRowProps {
  label: string
  value: ReactNode
  onCopy?: () => void
  valueClassName?: string
}

export function InfoRow({
  label,
  value,
  onCopy,
  valueClassName,
}: InfoRowProps) {
  return (
    <div className='flex items-center justify-between gap-4 border-b py-2 last:border-0'>
      <span className='text-muted-foreground shrink-0 text-sm'>{label}</span>
      <div className='flex min-w-0 items-center gap-1.5'>
        <span
          className={cn(
            'min-w-0 text-right text-sm font-medium break-words',
            valueClassName,
          )}
        >
          {value}
        </span>
        {onCopy && (
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label={label}
            onClick={onCopy}
          >
            <Copy />
          </Button>
        )}
      </div>
    </div>
  )
}
