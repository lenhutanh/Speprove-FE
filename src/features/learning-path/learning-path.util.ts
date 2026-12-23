import {
  BAND_STEP,
  TARGET_BAND,
} from '@/features/learning-path/learning-path.constants'

export function bandRange(from: number, to: number): number[] {
  return Array.from(
    { length: Math.round((to - from) / BAND_STEP) + 1 },
    (_, index) => from + index * BAND_STEP,
  )
}

/** One band above the current one, or the usual target when it is unknown. */
export function suggestTarget(speakingBand: number | null): number {
  if (speakingBand === null) return TARGET_BAND.DEFAULT
  return Math.min(TARGET_BAND.MAX, Math.max(TARGET_BAND.MIN, speakingBand + 1))
}
