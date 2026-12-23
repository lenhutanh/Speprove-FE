'use client'

import { SoundButton } from '@/components/shared/audio-player'
import { Badge } from '@/components/ui/badge'
import { useVoiceListQuery } from '@/features/voice/voice.query'
import { useAppPreference } from '@/store'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { VOCABULARY_LEVEL, VOCABULARY_TYPE } from '../vocabulary.constants'
import { getVocabularyAudioQueryOptions } from '../vocabulary.query'
import { Vocabulary } from '../vocabulary.type'
import { pickIpa, splitAround } from '../vocabulary.util'

const KNOWN_VOCABULARY_TYPES = new Set<string>(Object.values(VOCABULARY_TYPE))
const KNOWN_VOCABULARY_LEVELS = new Set<string>(Object.values(VOCABULARY_LEVEL))

/** One entry, laid out like a dictionary: the word on the left, its meaning and use on the right. */
export default function VocabularyItem({
  vocabulary,
}: {
  vocabulary: Vocabulary
}) {
  const t = useTranslations('practice.vocabulary')
  const queryClient = useQueryClient()
  const { voiceId } = useAppPreference()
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
  const example = splitAround(vocabulary.example ?? '', vocabulary.text)

  const resolveAudioUrl = async () => {
    if (!voiceId) return undefined

    const res = await queryClient.fetchQuery(
      getVocabularyAudioQueryOptions(vocabulary.id, voiceId),
    )
    return res.data.audioUrl
  }

  return (
    <article className='@container border-t py-5'>
      <div className='grid gap-x-8 gap-y-3 @xl:grid-cols-[14rem_minmax(0,1fr)]'>
        <div className='flex flex-col gap-1'>
          <div className='flex flex-wrap items-center gap-x-2.5 gap-y-1'>
            <h3 lang='en' className='text-xl font-bold wrap-anywhere'>
              {vocabulary.text}
            </h3>
            <Badge variant='soft'>{vocabulary.cefr ?? levelLabel}</Badge>
            <span className='text-muted-foreground text-sm italic'>
              {typeLabel}
            </span>
          </div>
          <div className='-ml-2.5 flex items-center'>
            <SoundButton
              label={`Nghe từ ${vocabulary.text}`}
              resolveUrl={resolveAudioUrl}
              className='size-11'
            />
            {ipa && (
              <span className='text-muted-foreground text-sm'>
                {ipa.accent} {ipa.text}
              </span>
            )}
          </div>
        </div>

        <div className='flex flex-col gap-2'>
          <p className='text-[17px] leading-snug'>{vocabulary.meaning}</p>
          {vocabulary.example && (
            <p
              lang='en'
              className='text-muted-foreground border-primary border-l-3 pl-3 leading-relaxed'
            >
              {example.before}
              <strong className='text-foreground'>{example.match}</strong>
              {example.after}
            </p>
          )}
        </div>
      </div>
    </article>
  )
}
