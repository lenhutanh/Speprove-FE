'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { Badge } from '@/components/ui/badge'
import { getVocabularyAudioQueryOptions } from '@/queries'
import { useAppPreference } from '@/store'
import { VocabularySuggestion } from '@/types'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useCallback } from 'react'

interface VocabularyItemProps {
  vocabulary: VocabularySuggestion
}

export default function VocabularyItem({ vocabulary }: VocabularyItemProps) {
  const t = useTranslations('practice.vocabulary')
  const queryClient = useQueryClient()
  const { voiceId } = useAppPreference()
  const levelLabel = t(`levels.${vocabulary.level}`)

  const resolveAudioUrl = useCallback(async () => {
    if (!voiceId) return undefined

    const res = await queryClient.fetchQuery(
      getVocabularyAudioQueryOptions(vocabulary.id, voiceId),
    )

    return res.data.audioUrl
  }, [queryClient, vocabulary.id, voiceId])

  return (
    <div className='border-border/60 bg-card/50 flex gap-2.5 rounded-lg border p-2.5 text-xs'>
      <div className='mt-0.5 shrink-0'>
        <AudioPlayer
          variant='minimal'
          iconVariant='volume'
          resolveUrl={resolveAudioUrl}
        />
      </div>

      <div className='min-w-0 flex-1 space-y-1'>
        <div className='flex flex-wrap items-center gap-1.5'>
          <h4 className='text-foreground text-sm font-semibold'>
            {vocabulary.text}
          </h4>
          <Badge
            variant='secondary'
            className='h-4.5 px-1.5 text-[10px] font-normal'
          >
            {vocabulary.type}
          </Badge>
          <Badge className='h-4.5 bg-indigo-50 px-1.5 text-[10px] font-normal text-indigo-700 hover:bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-950/40'>
            {levelLabel}
          </Badge>
        </div>

        <p className='text-muted-foreground text-xs leading-relaxed'>
          {vocabulary.meaning}
        </p>

        {vocabulary.example && (
          <p className='text-muted-foreground/80 text-xs leading-relaxed italic'>
            &ldquo;{vocabulary.example}&rdquo;
          </p>
        )}
      </div>
    </div>
  )
}
