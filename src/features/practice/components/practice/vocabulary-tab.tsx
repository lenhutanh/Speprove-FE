'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import VocabularyItem from '@/features/vocabulary/components/vocabulary-item'
import {
  VOCABULARY_LEVEL,
  VOCABULARY_LEVEL_OPTIONS,
  VOCABULARY_LEVEL_RANGE,
  VocabularyLevel,
} from '@/features/vocabulary/vocabulary.constants'
import { useGetVocabularyQuery } from '@/features/vocabulary/vocabulary.query'
import { BookOpen } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

export default function VocabularyTab({ questionId }: { questionId: string }) {
  const t = useTranslations('practice.vocabulary')
  const [level, setLevel] = useState<VocabularyLevel>(VOCABULARY_LEVEL.BASIC)
  const { data, isError, refetch } = useGetVocabularyQuery(questionId, level)
  const words = data?.data

  return (
    <div className='space-y-5'>
      <Tabs
        value={level}
        onValueChange={(value) => setLevel(value as VocabularyLevel)}
      >
        <TabsList variant='segmented' aria-label='Mức từ vựng'>
          {VOCABULARY_LEVEL_OPTIONS.map(({ value }) => (
            <TabsTrigger
              key={value}
              value={value}
              className='flex-wrap gap-x-1'
            >
              {t(`levels.${value}`)}{' '}
              <span className='text-sm font-normal'>
                ({VOCABULARY_LEVEL_RANGE[value]})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isError ? (
        <ErrorState
          title='Chưa tải được từ vựng'
          onRetry={() => void refetch()}
        />
      ) : !words ? (
        <div className='space-y-3'>
          <Skeleton className='h-28 rounded-xl' />
          <Skeleton className='h-28 rounded-xl' />
        </div>
      ) : words.length === 0 ? (
        <EmptyState
          bordered={false}
          icon={<BookOpen />}
          title={`Câu này chưa có từ ở mức ${t(`levels.${level}`)}`}
          description='Bạn xem thử mức khác nhé.'
        />
      ) : (
        <div>
          {words.map((word) => (
            <VocabularyItem key={word.id} vocabulary={word} />
          ))}
        </div>
      )}
    </div>
  )
}
