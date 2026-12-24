import { ToneBadge, type BadgeTone } from '@/components/shared/status-badge'
import type { ContentDifficulty } from '@/constants'
import { CONTENT_DIFFICULTY_LABEL } from '../../question-bank.constants'

const TONE: Record<ContentDifficulty, BadgeTone> = {
  EASY: 'good',
  MEDIUM: 'waiting',
  HARD: 'bad',
}

export function DifficultyBadge({ value }: { value: ContentDifficulty }) {
  return (
    <ToneBadge tone={TONE[value]}>{CONTENT_DIFFICULTY_LABEL[value]}</ToneBadge>
  )
}
