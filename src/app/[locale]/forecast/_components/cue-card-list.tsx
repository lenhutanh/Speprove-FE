'use client'

import { forecastQuestionApiRequest } from '@/api-requests'
import { EmptyState } from '@/components/shared/empty-state'
import { SplitView } from '@/components/shared/split-view'
import { Badge } from '@/components/ui/badge'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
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
import { QuestionRow } from '@/features/forecast/components/question-row'
import { useDebounce, useMobile } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { MessageSquare, Mic, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'

interface CueCardListSectionProps {
  forecastId: string
  forecastSlug: string
}

const ALL_CATEGORY = 'ALL'

export default function CueCardListSection({
  forecastId,
  forecastSlug,
}: CueCardListSectionProps) {
  const isMobile = useMobile()
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const [category, setCategory] = useState<string>(ALL_CATEGORY)
  const [cueCardPage, setCueCardPage] = useState(1)
  const [selectedCueCardId, setSelectedCueCardId] = useState<string | null>(
    null,
  )

  const cueCardsQuery = useQuery({
    queryKey: [
      'forecast-question-list',
      {
        forecastId,
        part: PART_GROUP.PART2,
        search: debouncedSearch || undefined,
        category: category === ALL_CATEGORY ? undefined : category,
        page: cueCardPage,
        limit: DEFAULT_PAGE_SIZE,
      },
    ],
    queryFn: () =>
      forecastQuestionApiRequest.getList({
        forecastId,
        part: PART_GROUP.PART2,
        search: debouncedSearch || undefined,
        category: category === ALL_CATEGORY ? undefined : category,
        page: cueCardPage,
        limit: DEFAULT_PAGE_SIZE,
        sortOrder: 'asc',
      }),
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

  const part3Query = useQuery({
    queryKey: [
      'forecast-question-list',
      {
        forecastId,
        part: PART_GROUP.PART3,
        parentId: selectedCueCard?.questionId,
        limit: 100,
      },
    ],
    queryFn: () =>
      forecastQuestionApiRequest.getList({
        forecastId,
        part: PART_GROUP.PART3,
        parentId: selectedCueCard?.questionId,
        page: 1,
        limit: 100,
        sortOrder: 'asc',
      }),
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
          <Link
            href={`${route.forecast}/${forecastSlug}/practice/${selectedCueCard.id}`}
            className='border-border bg-muted/30 hover:border-primary/50 hover:bg-accent/50 block rounded-md border p-3.5 transition-colors duration-150'
          >
            <div className='mb-1.5 flex items-center justify-between gap-2'>
              <Badge variant='secondary' className='text-xs'>
                Part 2 · Cue Card
              </Badge>
              <span className='text-primary inline-flex items-center gap-1 text-xs font-medium'>
                <Mic className='size-3.5' />
                Luyện ngay
              </span>
            </div>
            <p className='text-foreground font-medium'>
              {selectedCueCard.content}
            </p>
            {selectedCueCard.part === 2 &&
              selectedCueCard.bulletPoints?.length > 0 && (
                <ul className='text-muted-foreground mt-2 list-disc space-y-1 pl-5 text-sm'>
                  {selectedCueCard.bulletPoints.map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
              )}
          </Link>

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
                  href={`${route.forecast}/${forecastSlug}/practice/${question.id}`}
                />
              ))
            )}
          </div>
        </>
      )}
    </div>
  )

  return (
    <SplitView
      listTitle={`Cue Cards (${cueCardMeta?.total ?? cueCards.length})`}
      listToolbar={
        <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
          <InputGroup className='flex-1'>
            <InputGroupAddon>
              <Search className='size-4' />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setCueCardPage(1)
              }}
              placeholder='Tìm Cue Card...'
            />
            {search && (
              <InputGroupAddon align='inline-end'>
                <InputGroupButton
                  size='icon-xs'
                  aria-label='Xoá tìm kiếm'
                  onClick={() => {
                    setSearch('')
                    setCueCardPage(1)
                  }}
                >
                  <X className='size-3.5' />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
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
      detailBody={detailBody}
      mobileDetailOpen={mobileDetailOpen}
      onMobileDetailOpenChange={setMobileDetailOpen}
    />
  )
}
