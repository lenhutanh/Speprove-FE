import type { Change } from '@/features/analytics/analytics.util'
import { cn } from 'cn'

const toneOf = (value: number) => {
  if (value === 0) return 'text-muted-foreground'
  return value > 0 ? 'text-band-high' : 'text-band-mid'
}

interface ChangeTextProps {
  /** Null when there is nothing to compare with */
  change: Change | null
  className?: string
}

export function ChangeText({ change, className }: ChangeTextProps) {
  return (
    <span className={cn('text-sm', change && toneOf(change.value), className)}>
      {change?.text}
    </span>
  )
}
