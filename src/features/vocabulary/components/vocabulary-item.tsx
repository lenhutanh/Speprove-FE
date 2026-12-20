'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { Badge } from '@/components/ui/badge'
import { useVoiceListQuery } from '@/features/voice/voice.query'
import { useAppPreference } from '@/store'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useCallback } from 'react'
import { VOCABULARY_LEVEL, VOCABULARY_TYPE } from '../vocabulary.constants'
import { getVocabularyAudioQueryOptions } from '../vocabulary.query'
import { Vocabulary } from '../vocabulary.type'
import { pickIpa } from '../vocabulary.util'

interface VocabularyItemProps {
  vocabulary: Vocabulary
  variant?: 'default' | 'compact'
}

const KNOWN_VOCABULARY_TYPES = new Set<string>(Object.values(VOCABULARY_TYPE))
const KNOWN_VOCABULARY_LEVELS = new Set<string>(Object.values(VOCABULARY_LEVEL))

export default function VocabularyItem({
  vocabulary,
  variant = 'default',
}: VocabularyItemProps) {
  const t = useTranslations('practice.vocabulary')
  const queryClient = useQueryClient()
  const { voiceId } = useAppPreference()
  const compact = variant === 'compact'
  const voices = useVoiceListQuery().data?.data ?? []
  const voice =
    voices.find((item) => item.id === voiceId) ??
    voices.find((item) => item.isDefault)
  const ipa = pickIpa(vocabulary, voice?.locale)

  const levelLabel = KNOWN_VOCABULARY_LEVELS.has(vocabulary.level)
    ? t(`levels.${vocabulary.level}`)
    : vocabulary.level
  const typeLabel = KNOWN_VOCABULARY_TYPES.has(vocabulary.type)
    ? t(`types.${vocabulary.type}`)
    : vocabulary.type

  const resolveAudioUrl = useCallback(async () => {
    if (!voiceId) return undefined

    const res = await queryClient.fetchQuery(
      getVocabularyAudioQueryOptions(vocabulary.id, voiceId),
    )

    return res.data.audioUrl
  }, [queryClient, vocabulary.id, voiceId])

  return (
    <div
      className={
        compact
          ? 'border-border/60 bg-card/50 flex gap-2.5 rounded-lg border p-2.5 text-xs'
          : 'border-border flex gap-3 rounded-lg border px-4 py-3'
      }
    >
      <div className={compact ? 'mt-0.5 shrink-0' : undefined}>
        <AudioPlayer
          variant='minimal'
          iconVariant='volume'
          resolveUrl={resolveAudioUrl}
        />
      </div>

      <div className='min-w-0 flex-1 space-y-1'>
        <div
          className={
            compact
              ? 'flex flex-wrap items-center gap-1.5'
              : 'flex flex-wrap items-center gap-2'
          }
        >
          <h3
            className={
              compact
                ? 'text-foreground text-sm font-semibold'
                : 'text-sm font-semibold'
            }
          >
            {vocabulary.text}
          </h3>
          {ipa && (
            <span className='text-muted-foreground font-mono text-xs'>
              {ipa.accent} {ipa.text}
            </span>
          )}
          <Badge
            variant='secondary'
            className={
              compact
                ? 'h-4.5 px-1.5 text-[10px] font-normal'
                : 'text-xs font-medium'
            }
          >
            {typeLabel}
          </Badge>
          <Badge
            className={
              compact
                ? 'h-4.5 bg-indigo-50 px-1.5 text-[10px] font-normal text-indigo-700 hover:bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-950/40'
                : 'bg-indigo-50 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-950/40'
            }
          >
            {vocabulary.cefr ?? levelLabel}
          </Badge>
        </div>

        <p className='text-muted-foreground text-xs leading-relaxed'>
          {vocabulary.meaning}
        </p>

        {vocabulary.example && (
          <p
            className={
              compact
                ? 'text-muted-foreground/80 text-xs leading-relaxed italic'
                : 'text-muted-foreground text-xs leading-relaxed italic'
            }
          >
            {compact ? (
              <>&ldquo;{vocabulary.example}&rdquo;</>
            ) : (
              vocabulary.example
            )}
          </p>
        )}
      </div>
    </div>
  )
}
