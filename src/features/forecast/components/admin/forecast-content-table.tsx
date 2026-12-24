'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { RowActions } from '@/components/shared/row-actions'
import { RowLink } from '@/components/shared/row-link'
import {
  CONTENT_DIFFICULTY,
  DEFAULT_PAGE_SIZE,
  PART_KIND,
  type ContentDifficulty,
} from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { DifficultyBadge } from '@/features/question-bank/components/admin/difficulty-badge'
import { CONTENT_DIFFICULTY_OPTIONS } from '@/features/question-bank/question-bank.constants'
import { parsePage } from '@/features/question-bank/question-bank.util'
import { useQueryParams } from '@/hooks'
import { useRouter } from '@/i18n/navigation'
import type { ApiResponse, ForecastType } from '@/types'
import type { UseQueryResult } from '@tanstack/react-query'
import { Eye, Layers, X } from 'lucide-react'
import {
  useAdminForecastQuestions,
  useAdminForecastTopics,
} from '../../forecast.queries'
import type {
  AdminForecastQuestionType,
  AdminForecastTopicType,
} from '../../forecast.types'
import { forecastCueCardHref, forecastTopicHref } from '../../forecast.util'
import { useRemoveFromForecast } from '../../hooks/use-remove-from-forecast'

const FILTER_KEYS = ['search', 'difficulty'] as const

const useContentFilters = (forecastId: string) => {
  const { paramsObj } = useQueryParams()

  return {
    forecastId,
    search: paramsObj.search?.trim() || undefined,
    difficulty: Object.values(CONTENT_DIFFICULTY).find(
      (item) => item === paramsObj.difficulty,
    ),
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  }
}

/** A row of either half of a forecast: a topic, or a cue card */
interface ContentRow {
  linkId: string
  name: string
  href: string
  difficulty?: ContentDifficulty
  questionCount: number
}

export function ForecastTopicTable({ forecast }: { forecast: ForecastType }) {
  const query = useAdminForecastTopics(useContentFilters(forecast.id))

  return (
    <ForecastContentTable
      forecast={forecast}
      query={query}
      toRow={(topic: AdminForecastTopicType) => ({
        linkId: topic.id,
        name: topic.name,
        href: forecastTopicHref(forecast.id, topic.id),
        difficulty: topic.difficulty,
        questionCount: topic.questionCount,
      })}
      isTopic
      nameHeader='Chủ đề'
      countHeader='Câu hỏi'
      noun='chủ đề'
    />
  )
}

export function ForecastCueCardTable({ forecast }: { forecast: ForecastType }) {
  const query = useAdminForecastQuestions({
    ...useContentFilters(forecast.id),
    part: PART_KIND.TWO,
  })

  return (
    <ForecastContentTable
      forecast={forecast}
      query={query}
      toRow={(card: AdminForecastQuestionType) => ({
        linkId: card.id,
        name: card.content,
        href: forecastCueCardHref(forecast.id, card.id),
        difficulty: card.difficulty,
        questionCount: card.part === PART_KIND.TWO ? (card.part3Count ?? 0) : 0,
      })}
      nameHeader='Cue card'
      countHeader='Câu Part 3'
      noun='cue card'
    />
  )
}

interface ForecastContentTableProps<TItem> {
  forecast: ForecastType
  query: UseQueryResult<ApiResponse<TItem[]>>
  toRow: (item: TItem) => ContentRow
  isTopic?: boolean
  nameHeader: string
  countHeader: string
  noun: string
}

function ForecastContentTable<TItem>({
  forecast,
  query,
  toRow,
  isTopic = false,
  nameHeader,
  countHeader,
  noun,
}: ForecastContentTableProps<TItem>) {
  const router = useRouter()
  const { request, confirmProps } = useRemoveFromForecast(forecast)
  const { data, isLoading, isError, refetch } = query

  const columns: DataTableColumn<ContentRow>[] = [
    {
      id: 'name',
      header: nameHeader,
      cell: (row) => <RowLink href={row.href}>{row.name}</RowLink>,
    },
    {
      id: 'difficulty',
      header: 'Độ khó',
      wideOnly: true,
      cell: (row) =>
        row.difficulty && <DifficultyBadge value={row.difficulty} />,
    },
    {
      id: 'questions',
      header: countHeader,
      cell: ({ questionCount }) =>
        questionCount > 0 ? (
          `${questionCount} câu`
        ) : (
          <span className='text-rose-foreground font-semibold'>
            Chưa có câu
          </span>
        ),
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (row) => (
        <RowActions
          ariaLabel={`Tùy chọn của ${row.name}`}
          items={[
            {
              label: 'Xem câu hỏi',
              icon: Eye,
              onClick: () => router.push(row.href),
            },
            {
              label: 'Gỡ khỏi bộ đề',
              icon: X,
              permission: PERMISSION.FORECAST.UPDATE,
              onClick: () =>
                request({
                  linkId: row.linkId,
                  isTopic,
                  label: isTopic ? `chủ đề ${row.name}` : 'cue card này',
                  takesAlong:
                    row.questionCount > 0
                      ? `${row.questionCount} ${isTopic ? 'câu hỏi của chủ đề' : 'câu Part 3 đi kèm'}`
                      : undefined,
                }),
            },
          ]}
        />
      ),
    },
  ]

  return (
    <div className='space-y-4'>
      <FilterBar searchPlaceholder={`Tìm ${noun}`}>
        <FilterSelect
          param='difficulty'
          label='Độ khó'
          allLabel='Mọi độ khó'
          options={CONTENT_DIFFICULTY_OPTIONS}
        />
      </FilterBar>
      <DataTable
        columns={columns}
        data={(data?.data ?? []).map(toRow)}
        meta={data?.meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun={noun}
        filterKeys={FILTER_KEYS}
        emptyIcon={<Layers />}
        emptyDescription={`Bấm “Thêm ${noun}” để chọn từ kho.`}
        getRowId={(row) => row.linkId}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
