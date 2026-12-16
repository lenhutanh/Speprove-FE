'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { SplitView } from '@/components/shared/split-view'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DEFAULT_PAGE_SIZE,
  PART2_CATEGORY_OPTIONS,
  PART_GROUP,
  type Part2Category,
} from '@/constants'
import { useDebounce, useMobile } from '@/hooks'
import { Link } from '@/i18n/navigation'
import { useForecastQuestionListQuery } from '@/queries'
import route from '@/routes'
import type { ForecastQuestionType } from '@/types'
import { cn } from 'cn'
import { MessageSquare, Mic } from 'lucide-react'
import { type ReactNode, useMemo, useState } from 'react'
import { ForecastSearchInput } from './forecast-search-input'
import { QuestionRow } from './question-row'

const ALL_CATEGORY = 'ALL'

export interface ForecastPart23OverlayContext {
  selectedCueCard: ForecastQuestionType | null
  cueCards: ForecastQuestionType[]
  part3Questions: ForecastQuestionType[]
}

interface ForecastPart23ViewProps {
  forecastId: string
  forecastSlug?: string
  listAction?: ReactNode
  renderDetailAction?: (selectedCueCard: ForecastQuestionType) => ReactNode
  renderOverlays?: (ctx: ForecastPart23OverlayContext) => ReactNode
}

export function ForecastPart23View({
  forecastId,
  forecastSlug,
  listAction,
  renderDetailAction,
  renderOverlays,
}: ForecastPart23ViewProps) {
  const isMobile = useMobile()
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const [category, setCategory] = useState<string>(ALL_CATEGORY)
  const [cueCardPage, setCueCardPage] = useState(1)
  const [selectedCueCardId, setSelectedCueCardId] = useState<string | null>(
    null,
  )

  const cueCardsQuery = useForecastQuestionListQuery({
    params: {
      forecastId,
      part: PART_GROUP.PART2,
      search: debouncedSearch || undefined,
      category:
        category === ALL_CATEGORY ? undefined : (category as Part2Category),
      page: cueCardPage,
      limit: DEFAULT_PAGE_SIZE,
      sortOrder: 'asc',
    },
    enabled: Boolean(forecastId),
  })

  const cueCards = useMemo(
    () => cueCardsQuery.data?.data ?? [],
    [cueCardsQuery.data?.data],
  )
  const cueCardMeta = cueCardsQuery.data?.meta

  const selectedCueCard = useMemo(
    () =>
      cueCards.find((card) => card.id === selectedCueCardId) ??
      cueCards[0] ??
      null,
    [cueCards, selectedCueCardId],
  )

  const part3Query = useForecastQuestionListQuery({
    params: {
      forecastId,
      part: PART_GROUP.PART3,
      parentId: selectedCueCard?.questionId,
      page: 1,
      limit: 100,
      sortOrder: 'asc',
    },
    enabled: Boolean(selectedCueCard?.questionId),
  })

  const part3Questions = useMemo(
    () => part3Query.data?.data ?? [],
    [part3Query.data?.data],
  )

  const listBody = cueCardsQuery.isLoading ? (
    <div className='space-y-2'>
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className='h-16 w-full' />
      ))}
    </div>
  ) : cueCards.length === 0 ? (
    <EmptyState
      size='sm'
      icon={<MessageSquare />}
      title='Chưa có Cue Card Part 2 nào.'
    />
  ) : (
    <div className='space-y-2'>
      {cueCards.map((card) => (
        <button
          key={card.id}
          type='button'
          onClick={() => {
            setSelectedCueCardId(card.id)
            if (isMobile) setMobileDetailOpen(true)
          }}
          className={cn(
            'w-full rounded-md border p-3 text-left transition-colors',
            selectedCueCard?.id === card.id
              ? 'border-primary bg-primary/5'
              : 'border-border hover:bg-muted/50',
          )}
        >
          <div className='mb-1.5 flex items-center justify-between gap-2'>
            <Badge variant='outline' className='shrink-0'>
              {card.order}
            </Badge>
            {card.part === 2 && (
              <Badge variant='secondary' className='text-xs'>
                {PART2_CATEGORY_OPTIONS[card.category as Part2Category]
                  ?.label ?? card.category}
              </Badge>
            )}
          </div>
          <p className='text-foreground line-clamp-2 text-sm font-medium'>
            {card.content}
          </p>
        </button>
      ))}
    </div>
  )

  const cueCardSummary = selectedCueCard && (
    <>
      {forecastSlug && (
        <div className='mb-1.5 flex items-center justify-between gap-2'>
          <Badge variant='secondary' className='text-xs'>
            Part 2 · Cue Card
          </Badge>
          <span className='text-primary inline-flex items-center gap-1 text-xs font-medium'>
            <Mic className='size-3.5' />
            Luyện ngay
          </span>
        </div>
      )}
      <p className='text-foreground font-medium'>{selectedCueCard.content}</p>
      {selectedCueCard.part === 2 &&
        selectedCueCard.bulletPoints?.length > 0 && (
          <ul className='text-muted-foreground mt-2 list-disc space-y-1 pl-5 text-sm'>
            {selectedCueCard.bulletPoints.map((bullet, i) => (
              <li key={i}>{bullet}</li>
            ))}
          </ul>
        )}
    </>
  )

  const detailBody = (
    <div className='space-y-4'>
      {!selectedCueCard ? (
        <EmptyState
          size='sm'
          icon={<MessageSquare />}
          title='Chọn một Cue Card để xem gợi ý và câu hỏi Part 3.'
        />
      ) : (
        <>
          {forecastSlug ? (
            <Link
              href={`${route.forecast}/${forecastSlug}/practice/${selectedCueCard.id}`}
              className='border-border bg-muted/30 hover:border-primary/50 hover:bg-accent/50 block rounded-md border p-3.5 transition-colors duration-150'
            >
              {cueCardSummary}
            </Link>
          ) : (
            <div className='border-border bg-muted/30 rounded-md border p-3.5'>
              {cueCardSummary}
            </div>
          )}

          <div className='space-y-2'>
            <h4 className='text-foreground text-sm font-medium'>
              Câu hỏi Part 3 ({part3Questions.length})
            </h4>
            {part3Query.isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className='h-12 w-full' />
              ))
            ) : part3Questions.length === 0 ? (
              <EmptyState
                size='sm'
                icon={<MessageSquare />}
                title='Cue Card này chưa có câu hỏi Part 3 nào.'
              />
            ) : (
              part3Questions.map((question, idx) => (
                <QuestionRow
                  key={question.id}
                  index={idx + 1}
                  content={question.content}
                  href={
                    forecastSlug
                      ? `${route.forecast}/${forecastSlug}/practice/${question.id}`
                      : undefined
                  }
                />
              ))
            )}
          </div>
        </>
      )}
    </div>
  )

  return (
    <>
      <SplitView
        listTitle={`Cue Cards (${cueCardMeta?.total ?? cueCards.length})`}
        listAction={listAction}
        listToolbar={
          <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
            <ForecastSearchInput
              className='flex-1'
              value={search}
              onChange={(value) => {
                setSearch(value)
                setCueCardPage(1)
              }}
              placeholder='Tìm Cue Card...'
            />
            <Select
              value={category}
              onValueChange={(value) => {
                setCategory(value)
                setCueCardPage(1)
              }}
            >
              <SelectTrigger className='w-full sm:w-36'>
                <SelectValue placeholder='Nhóm' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_CATEGORY}>Tất cả nhóm</SelectItem>
                {Object.values(PART2_CATEGORY_OPTIONS).map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
        listBody={listBody}
        listMeta={cueCardMeta}
        onListPageChange={setCueCardPage}
        detailTitle='Chi tiết Cue Card'
        detailAction={
          selectedCueCard ? renderDetailAction?.(selectedCueCard) : undefined
        }
        detailBody={detailBody}
        mobileDetailOpen={mobileDetailOpen}
        onMobileDetailOpenChange={setMobileDetailOpen}
      />
      {renderOverlays?.({ selectedCueCard, cueCards, part3Questions })}
    </>
  )
}
