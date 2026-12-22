'use client'

import { BankPickerDialog } from '@/components/shared/bank-picker-dialog'
import { HasPermission } from '@/components/shared/has-permission'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CONTENT_STATUS,
  DEFAULT_PAGE_SIZE,
  PART2_CATEGORY_OPTIONS,
  PART_GROUP,
  PART_KIND,
  type Part2Category,
} from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useQuestionListQuery } from '@/features/question-bank/question-bank.query'
import { useDebounce } from '@/hooks'
import { useForecastQuestionListQuery } from '@/queries'
import type { ForecastQuestionType } from '@/types'
import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { FORECAST_LIMITS } from '../../forecast.constants'
import { useImportForecastQuestionsMutation } from '../../forecast.queries'
import { ForecastPart23View } from '../forecast-part23-view'

interface ForecastPart23PanelProps {
  forecastId: string
}

const ALL_CATEGORY = 'ALL'

interface Part23PickersProps {
  forecastId: string
  selectedCueCard: ForecastQuestionType | null
  cueCards: ForecastQuestionType[]
  part3Questions: ForecastQuestionType[]
  cueCardPickerOpen: boolean
  setCueCardPickerOpen: (open: boolean) => void
  part3PickerOpen: boolean
  setPart3PickerOpen: (open: boolean) => void
}

function Part23Pickers({
  forecastId,
  selectedCueCard,
  cueCards,
  part3Questions,
  cueCardPickerOpen,
  setCueCardPickerOpen,
  part3PickerOpen,
  setPart3PickerOpen,
}: Part23PickersProps) {
  const [cueCardBankSearch, setCueCardBankSearch] = useState('')
  const debouncedCueCardBankSearch = useDebounce(cueCardBankSearch)
  const [cueCardBankCategory, setCueCardBankCategory] =
    useState<string>(ALL_CATEGORY)
  const [bankCueCardPage, setBankCueCardPage] = useState(1)
  const [part3BankSearch, setPart3BankSearch] = useState('')
  const debouncedPart3BankSearch = useDebounce(part3BankSearch)
  const [bankPart3Page, setBankPart3Page] = useState(1)

  const allForecastCueCardsQuery = useForecastQuestionListQuery({
    params: {
      forecastId,
      part: PART_GROUP.PART2,
      page: 1,
      limit: FORECAST_LIMITS.CUE_CARDS_MAX,
      sortOrder: 'asc',
    },
    enabled: cueCardPickerOpen,
  })

  const bankCueCardsQuery = useQuestionListQuery(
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

  const bankPart3Query = useQuestionListQuery(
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

  return (
    <>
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

export function ForecastPart23Panel({ forecastId }: ForecastPart23PanelProps) {
  const [cueCardPickerOpen, setCueCardPickerOpen] = useState(false)
  const [part3PickerOpen, setPart3PickerOpen] = useState(false)

  return (
    <ForecastPart23View
      forecastId={forecastId}
      listAction={
        <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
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
      renderDetailAction={() => (
        <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
          <Button size='sm' onClick={() => setPart3PickerOpen(true)}>
            <Plus className='size-4' />
            Thêm Part 3
          </Button>
        </HasPermission>
      )}
      renderOverlays={({ selectedCueCard, cueCards, part3Questions }) => (
        <Part23Pickers
          forecastId={forecastId}
          selectedCueCard={selectedCueCard}
          cueCards={cueCards}
          part3Questions={part3Questions}
          cueCardPickerOpen={cueCardPickerOpen}
          setCueCardPickerOpen={setCueCardPickerOpen}
          part3PickerOpen={part3PickerOpen}
          setPart3PickerOpen={setPart3PickerOpen}
        />
      )}
    />
  )
}
