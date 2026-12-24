import { BandScoreVariant } from '@/lib/band-score'

export const BAND_SCORE_BADGE_VARIANTS: Record<BandScoreVariant, string> = {
  success:
    'border-transparent bg-emerald-100 text-emerald-800 dark:border-transparent dark:bg-emerald-950/30 dark:text-emerald-400',
  caution:
    'border-transparent bg-amber-100 text-amber-800 dark:border-transparent dark:bg-amber-950/30 dark:text-amber-400',
  warning:
    'border-transparent bg-orange-100 text-orange-800 dark:border-transparent dark:bg-orange-950/30 dark:text-orange-400',
  destructive:
    'border-transparent bg-red-100 text-red-800 dark:border-transparent dark:bg-red-950/30 dark:text-red-400',
  default:
    'border-transparent bg-muted text-muted-foreground dark:border-transparent',
}

export const BAND_SCORE_TEXT_VARIANTS: Record<BandScoreVariant, string> = {
  success: 'text-band-high',
  caution: 'text-band-high',
  warning: 'text-band-mid',
  destructive: 'text-band-low',
  default: 'text-muted-foreground',
}

/** The colour of a bar that stands for a band, in a chart or in a row. */
export const BAND_SCORE_FILL: Record<BandScoreVariant, string> = {
  success: 'var(--band-high-fill)',
  caution: 'var(--band-high-fill)',
  warning: 'var(--band-mid-fill)',
  destructive: 'var(--band-low-fill)',
  default: 'var(--muted-foreground)',
}
