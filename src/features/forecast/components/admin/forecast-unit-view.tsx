'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { DetailState } from '@/components/shared/detail-state'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowLink } from '@/components/shared/row-link'
import { Button } from '@/components/ui/button'
import { CONTENT_STATUS, PART_GROUP, PART_KIND } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { getQuestionHref } from '@/features/question-bank/components/admin/question-columns'
import { useQuestionListQuery } from '@/features/question-bank/question-bank.query'
import { useVocabularyCountsQuery } from '@/features/vocabulary/vocabulary.query'
import { usePermission } from '@/hooks'
import route from '@/routes'
import { MessageCircleQuestion, Plus, X } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { FORECAST_LIMITS } from '../../forecast.constants'
import {
  useAdminForecastDetail,
  useAdminForecastQuestion,
  useAdminForecastQuestions,
  useAdminForecastTopic,
} from '../../forecast.queries'
import type {
  AdminForecastQuestionType,
  ForecastQuestionListQuery,
} from '../../forecast.types'
import { quarterTitle } from '../../forecast.util'
import { useRemoveFromForecast } from '../../hooks/use-remove-from-forecast'
import { AddQuestionsDialog } from './forecast-pickers'

interface ForecastTopicViewProps {
  forecastId: string
  /** The link between the forecast and the topic */
  linkId: string
}

/** A Part 1 topic inside one forecast, with the questions that are used there. */
export function ForecastTopicView({
  forecastId,
  linkId,
}: ForecastTopicViewProps) {
  const { data, isLoading } = useAdminForecastTopic(linkId)
  const topic = data?.data
  const topicId = topic?.topic.id

  const bankQuery = useQuestionListQuery(
    {
      part: PART_KIND.ONE,
      topicId,
      status: CONTENT_STATUS.ACTIVE,
      limit: 1,
    },
    Boolean(topicId),
  )
  const inBank = bankQuery.data?.meta?.total

  if (!topic || !topicId) {
    return (
      <DetailState
        isLoading={isLoading}
        noun='chủ đề'
        back={{
          href: `${route.adminForecasts}/${forecastId}`,
          label: 'Về bộ đề',
        }}
      />
    )
  }

  return (
    <ForecastUnitView
      forecastId={forecastId}
      title={topic.name}
      describe={(forecastTitle, used) =>
        `Chủ đề Part 1 trong ${forecastTitle}.${inBank === undefined ? '' : ` Dùng ${used} trên ${inBank} câu của kho.`}`
      }
      listQuery={{ part: PART_KIND.ONE, forecastTopicId: linkId }}
      addLabel='Thêm câu hỏi'
      addTitle={`Thêm câu hỏi về ${topic.name}`}
      scope={{ part: PART_KIND.ONE, topicId, forecastTopicId: linkId }}
    />
  )
}

interface ForecastCueCardViewProps {
  forecastId: string
  /** The link between the forecast and the cue card */
  linkId: string
}

/** A cue card inside one forecast, with the Part 3 questions that go with it. */
export function ForecastCueCardView({
  forecastId,
  linkId,
}: ForecastCueCardViewProps) {
  const { data, isLoading } = useAdminForecastQuestion(linkId)
  const card = data?.data

  if (card?.part !== PART_KIND.TWO) {
    return (
      <DetailState
        isLoading={isLoading}
        noun='cue card'
        back={{
          href: `${route.adminForecasts}/${forecastId}?part=${PART_GROUP.PART2}`,
          label: 'Về bộ đề',
        }}
      />
    )
  }

  return (
    <ForecastUnitView
      forecastId={forecastId}
      title={card.content}
      describe={(forecastTitle) =>
        `Câu Part 3 đi kèm cue card này trong ${forecastTitle}.`
      }
      listQuery={{ part: PART_KIND.THREE, parentId: card.questionId }}
      addLabel='Thêm câu Part 3'
      addTitle='Thêm câu Part 3'
      scope={{ part: PART_KIND.THREE, parentId: card.questionId }}
    />
  )
}

interface ForecastUnitViewProps {
  forecastId: string
  title: string
  describe: (forecastTitle: string, used: number) => string
  listQuery: Omit<ForecastQuestionListQuery, 'forecastId'>
  addLabel: string
  addTitle: string
  scope: ComponentProps<typeof AddQuestionsDialog>['scope']
}

function ForecastUnitView({
  forecastId,
  title,
  describe,
  listQuery,
  addLabel,
  addTitle,
  scope,
}: ForecastUnitViewProps) {
  const { can } = usePermission()
  const forecast = useAdminForecastDetail(forecastId).data?.data
  const { data, isLoading, isError, refetch } = useAdminForecastQuestions({
    ...listQuery,
    forecastId,
    limit: FORECAST_LIMITS.CUE_CARDS_MAX,
  })
  const { request, confirmProps } = useRemoveFromForecast(forecast)
  const [addOpen, setAddOpen] = useState(false)

  const questions = data?.data ?? []
  const canSeeWords = can(PERMISSION.VOCABULARY.LIST)
  const countsQuery = useVocabularyCountsQuery(
    questions.map(({ questionId }) => questionId),
    canSeeWords,
  )
  const wordCounts = new Map(
    countsQuery.data?.data?.map((row) => [row.questionId, row.count]),
  )

  const forecastTitle = forecast ? quarterTitle(forecast) : 'bộ đề này'
  const isPart3 = listQuery.part === PART_KIND.THREE

  const columns: DataTableColumn<AdminForecastQuestionType>[] = [
    {
      id: 'content',
      header: 'Câu hỏi',
      cell: ({ questionId, content, part }) =>
        canSeeWords ? (
          <RowLink href={getQuestionHref({ id: questionId, part })}>
            {content}
          </RowLink>
        ) : (
          content
        ),
    },
  ]
  if (canSeeWords) {
    columns.push({
      id: 'words',
      header: 'Từ vựng',
      wideOnly: true,
      cell: ({ questionId }) => wordCounts.get(questionId) ?? 0,
    })
  }
  columns.push({
    id: 'actions',
    header: <span className='sr-only'>Thao tác</span>,
    cell: ({ id, content }) => (
      <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
        <Button
          variant='ghost'
          size='icon-touch'
          aria-label={`Gỡ “${content}” khỏi bộ đề`}
          onClick={() => request({ linkId: id, label: 'câu này' })}
        >
          <X />
        </Button>
      </HasPermission>
    ),
  })

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title={title}
        description={describe(forecastTitle, questions.length)}
        back={{
          href: `${route.adminForecasts}/${forecastId}${isPart3 ? `?part=${PART_GROUP.PART2}` : ''}`,
          label: forecast ? forecastTitle : 'Về bộ đề',
        }}
        actions={
          <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
            <Button size='touch' onClick={() => setAddOpen(true)}>
              <Plus />
              {addLabel}
            </Button>
          </HasPermission>
        }
      />

      <DataTable
        columns={columns}
        data={questions}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun={isPart3 ? 'câu Part 3' : 'câu hỏi'}
        emptyIcon={<MessageCircleQuestion />}
        emptyDescription={`Bấm “${addLabel}” để chọn từ kho.`}
      />

      <AddQuestionsDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        title={addTitle}
        forecastId={forecastId}
        scope={scope}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
