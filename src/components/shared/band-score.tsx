import { BAND_SCORE_TEXT_VARIANTS } from '@/constants'
import { getBandScoreMeta } from '@/lib'
import { cn } from 'cn'

interface BandScoreProps {
  value: number | null | undefined
  className?: string
}

export function BandScore({ value, className }: BandScoreProps) {
  const { label, variant } = getBandScoreMeta(value)
  const text = value == null ? '–' : value.toFixed(1)

  return (
    <span
      role='img'
      aria-label={
        value == null ? label : `Band ${text}, ${label.toLowerCase()}`
      }
      className={cn(
        'font-bold whitespace-nowrap tabular-nums',
        BAND_SCORE_TEXT_VARIANTS[variant],
        className,
      )}
    >
      {text}
    </span>
  )
}
