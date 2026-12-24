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
  size?: 'default' | 'touch'
}

export function InfoRow({
  label,
  value,
  onCopy,
  valueClassName,
  size = 'default',
}: InfoRowProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 border-b last:border-0',
        size === 'touch' ? 'min-h-13 text-base' : 'py-2 text-sm',
      )}
    >
      <span className='text-muted-foreground shrink-0'>{label}</span>
      <div className='flex min-w-0 items-center gap-1.5'>
        <span
          className={cn(
            'min-w-0 text-right font-medium break-words',
            valueClassName,
          )}
        >
          {value}
        </span>
        {onCopy && (
          <Button
            type='button'
            variant='ghost'
            size={size === 'touch' ? 'icon-touch' : 'icon-xs'}
            aria-label={`Sao chép ${label.toLowerCase()}`}
            onClick={onCopy}
          >
            <Copy />
          </Button>
        )}
      </div>
    </div>
  )
}
