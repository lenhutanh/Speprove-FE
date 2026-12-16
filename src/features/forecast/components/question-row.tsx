'use client'

import { Badge } from '@/components/ui/badge'
import { Link } from '@/i18n/navigation'
import { cn } from 'cn'
import type { ReactNode } from 'react'

interface QuestionRowProps {
  index: number
  content: string
  href?: string
  trailing?: ReactNode
  className?: string
}

export function QuestionRow({
  index,
  content,
  href,
  trailing,
  className,
}: QuestionRowProps) {
  const rowClassName = cn(
    'border-border bg-card flex items-start gap-3 rounded-md border p-3 text-sm',
    href &&
      'hover:border-primary/50 hover:bg-accent/50 transition-colors duration-150',
    className,
  )

  const body = (
    <>
      <Badge variant='outline' className='shrink-0'>
        {index}
      </Badge>
      <p className='text-foreground min-w-0 flex-1 break-words'>{content}</p>
      {trailing && <div className='shrink-0'>{trailing}</div>}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={rowClassName}>
        {body}
      </Link>
    )
  }

  return <div className={rowClassName}>{body}</div>
}
