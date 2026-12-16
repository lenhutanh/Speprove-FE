'use client'

import { forecastQuestionApiRequest } from '@/api-requests'
import { EmptyState } from '@/components/shared/empty-state'
import { HasPermission } from '@/components/shared/has-permission'
import { SplitView } from '@/components/shared/split-view'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
  CONTENT_STATUS,
  DEFAULT_PAGE_SIZE,
  PART2_CATEGORY_OPTIONS,
  PART_GROUP,
  PART_KIND,
  type Part2Category,
} from '@/constants'
import { useDebounce, useMobile } from '@/hooks'
import { useQuery } from '@tanstack/react-query'
import { cn } from 'cn'
import { MessageSquare, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FORECAST_LIMITS, FORECAST_PERMISSION } from '../../forecast.constants'
import {
  useBankQuestionsQuery,
  useImportForecastQuestionsMutation,
} from '../../forecast.queries'
import { QuestionRow } from '../question-row'
import { BankPickerDialog } from './bank-picker-dialog'

interface ForecastPart23PanelProps {
  forecastId: string
}

const ALL_CATEGORY = 'ALL'

export function ForecastPart23Panel({ forecastId }: ForecastPart23PanelProps) {
  const isMobile = useMobile()
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const [category, setCategory] = useState<string>(ALL_CATEGORY)
  const [cueCardPage, setCueCardPage] = useState(1)
  const [selectedCueCardId, setSelectedCueCardId] = useState<string | null>(
    null,
  )
  const [cueCardPickerOpen, setCueCardPickerOpen] = useState(false)
  const [cueCardBankSearch, setCueCardBankSearch] = useState('')
  const debouncedCueCardBankSearch = useDebounce(cueCardBankSearch)
  const [cueCardBankCategory, setCueCardBankCategory] =
    useState<string>(ALL_CATEGORY)
  const [bankCueCardPage, setBankCueCardPage] = useState(1)
  const [part3PickerOpen, setPart3PickerOpen] = useState(false)
  const [part3BankSearch, setPart3BankSearch] = useState('')
  const debouncedPart3BankSearch = useDebounce(part3BankSearch)
  const [bankPart3Page, setBankPart3Page] = useState(1)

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

  const allForecastCueCardsQuery = useQuery({
    queryKey: [
      'forecast-question-list',
      {
        forecastId,
        part: PART_GROUP.PART2,
        limit: FORECAST_LIMITS.CUE_CARDS_MAX,
        all: true,
      },
    ],
    queryFn: () =>
      forecastQuestionApiRequest.getList({
        forecastId,
        part: PART_GROUP.PART2,
        page: 1,
        limit: FORECAST_LIMITS.CUE_CARDS_MAX,
        sortOrder: 'asc',
      }),
    enabled: cueCardPickerOpen,
  })

  const bankCueCardsQuery = useBankQuestionsQuery(
    {
      part: PART_KIND.TWO,
      search: debouncedCueCardBankSearch || undefined,
      category:
        cueCardBankCategory === ALL_CATEGORY
          ? undefined
          : (cueCardBankCategory as Part2Category),
      status: CONTENT_STATUS.ACTIVE,
      page: bankCueCardPage,
      limit: DEFAULT_PAGE_SIZE,
    },
    cueCardPickerOpen,
  )

  const bankPart3Query = useBankQuestionsQuery(
    {
      part: PART_KIND.THREE,
      parentId: selectedCueCard?.questionId,
      search: debouncedPart3BankSearch || undefined,
      status: CONTENT_STATUS.ACTIVE,
      page: bankPart3Page,
      limit: DEFAULT_PAGE_SIZE,
    },
    part3PickerOpen && Boolean(selectedCueCard?.questionId),
  )

  const importQuestionsMutation = useImportForecastQuestionsMutation(forecastId)

  const existingCueCardIds = useMemo(
    () =>
      new Set(
        (allForecastCueCardsQuery.data?.data ?? cueCards).map(
          (item) => item.questionId,
        ),
      ),
    [allForecastCueCardsQuery.data?.data, cueCards],
  )

  const part3Questions = useMemo(
    () => part3Query.data?.data ?? [],
    [part3Query.data?.data],
  )
  const existingPart3Ids = useMemo(
    () => new Set(part3Questions.map((item) => item.questionId)),
    [part3Questions],
  )

  const handleImportCueCards = async (questionIds: string[]) => {
    try {
      await importQuestionsMutation.mutateAsync({
        forecastId,
        part: PART_KIND.TWO,
        questionIds,
      })
      toast.success('Đã thêm Cue Card vào Forecast')
      setCueCardPickerOpen(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể thêm Cue Card',
      )
    }
  }

  const handleImportPart3 = async (questionIds: string[]) => {
    try {
      await importQuestionsMutation.mutateAsync({
        forecastId,
        part: PART_KIND.THREE,
        questionIds,
      })
      toast.success('Đã thêm câu hỏi Part 3 vào Cue Card')
      setPart3PickerOpen(false)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Không thể thêm câu hỏi Part 3',
      )
    }
  }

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
          <div className='border-border bg-muted/30 rounded-md border p-3.5'>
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
          </div>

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
        listAction={
          <HasPermission permission={FORECAST_PERMISSION.UPDATE}>
            <Button
              size='sm'
              variant='outline'
              onClick={() => setCueCardPickerOpen(true)}
            >
              <Plus className='size-4' />
              Thêm Cue Card
            </Button>
          </HasPermission>
        }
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
        detailAction={
          selectedCueCard && (
            <HasPermission permission={FORECAST_PERMISSION.UPDATE}>
              <Button size='sm' onClick={() => setPart3PickerOpen(true)}>
                <Plus className='size-4' />
                Thêm Part 3
              </Button>
            </HasPermission>
          )
        }
        detailBody={detailBody}
        mobileDetailOpen={mobileDetailOpen}
        onMobileDetailOpenChange={setMobileDetailOpen}
      />

      <BankPickerDialog
        open={cueCardPickerOpen}
        onOpenChange={setCueCardPickerOpen}
        title='Thêm Cue Card (Part 2) từ ngân hàng'
        description='Chọn các Cue Card đang hoạt động để gắn trực tiếp vào Forecast.'
        searchPlaceholder='Tìm nội dung Cue Card...'
        filter={
          <Select
            value={cueCardBankCategory}
            onValueChange={(value) => {
              setCueCardBankCategory(value)
              setBankCueCardPage(1)
            }}
          >
            <SelectTrigger className='w-full sm:w-40'>
              <SelectValue placeholder='Nhóm chủ đề' />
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
        }
        options={(bankCueCardsQuery.data?.data ?? []).map((item) => ({
          id: item.id,
          label: item.content,
          meta: item.category ? (
            <Badge variant='outline' className='text-xs'>
              {PART2_CATEGORY_OPTIONS[item.category]?.label ?? item.category}
            </Badge>
          ) : undefined,
        }))}
        existingIds={existingCueCardIds}
        isLoading={bankCueCardsQuery.isLoading}
        isSubmitting={importQuestionsMutation.isPending}
        searchValue={cueCardBankSearch}
        onSearchChange={(value) => {
          setCueCardBankSearch(value)
          setBankCueCardPage(1)
        }}
        meta={bankCueCardsQuery.data?.meta}
        onPageChange={setBankCueCardPage}
        onConfirm={handleImportCueCards}
      />

      <BankPickerDialog
        open={part3PickerOpen}
        onOpenChange={setPart3PickerOpen}
        title='Thêm câu hỏi Part 3 từ ngân hàng'
        description='Hiển thị các câu hỏi Part 3 thuộc Cue Card đang chọn.'
        searchPlaceholder='Tìm nội dung câu hỏi Part 3...'
        options={(bankPart3Query.data?.data ?? []).map((item) => ({
          id: item.id,
          label: item.content,
        }))}
        existingIds={existingPart3Ids}
        isLoading={bankPart3Query.isLoading}
        isSubmitting={importQuestionsMutation.isPending}
        searchValue={part3BankSearch}
        onSearchChange={(value) => {
          setPart3BankSearch(value)
          setBankPart3Page(1)
        }}
        meta={bankPart3Query.data?.meta}
        onPageChange={setBankPart3Page}
        onConfirm={handleImportPart3}
      />
    </>
  )
}
