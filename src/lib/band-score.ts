export type BandScoreLevel = 'weak' | 'developing' | 'competent' | 'good'
export type BandScoreVariant =
  'destructive' | 'warning' | 'caution' | 'success' | 'default'

export interface BandScoreMeta {
  level: BandScoreLevel | 'unscored'
  label: string
  variant: BandScoreVariant
}

export function getBandScoreMeta(
  score: number | null | undefined,
): BandScoreMeta {
  if (score == null) {
    return { level: 'unscored', label: 'Chưa có điểm', variant: 'default' }
  }
  if (score >= 7.0) {
    return { level: 'good', label: 'Rất tốt', variant: 'success' }
  }
  if (score >= 6.0) {
    return { level: 'competent', label: 'Khá vững', variant: 'caution' }
  }
  if (score >= 5.0) {
    return { level: 'developing', label: 'Đang tiến bộ', variant: 'warning' }
  }
  return { level: 'weak', label: 'Cần luyện thêm', variant: 'destructive' }
}
