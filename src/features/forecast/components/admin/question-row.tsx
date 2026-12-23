import { Badge } from '@/components/ui/badge'
import { cn } from 'cn'
import type { ReactNode } from 'react'

interface QuestionRowProps {
  index: number
  content: string
  trailing?: ReactNode
  className?: string
}

export function QuestionRow({
  index,
  content,
  trailing,
  className,
}: QuestionRowProps) {
  return (
    <div
      className={cn(
        'border-border bg-card flex items-start gap-3 rounded-md border p-3 text-sm',
        className,
      )}
    >
      <Badge variant='outline' className='shrink-0'>
        {index}
      </Badge>
      <p className='text-foreground min-w-0 flex-1 break-words'>{content}</p>
      {trailing && <div className='shrink-0'>{trailing}</div>}
    </div>
  )
}
