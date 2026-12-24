'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DetailState } from '@/components/shared/detail-state'
import { EmptyState } from '@/components/shared/empty-state'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FORECAST_STATUS, PART_GROUP } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useQueryParams } from '@/hooks'
import { useRouter } from '@/i18n/navigation'
import route from '@/routes'
import type { ForecastStatus } from '@/types'
import {
  Archive,
  BookOpen,
  Check,
  FileJson,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { useAdminForecastDetail } from '../../forecast.queries'
import type { ForecastContent } from '../../forecast.types'
import { quarterMonths, quarterTitle } from '../../forecast.util'
import {
  FORECAST_ACTION,
  useForecastActions,
} from '../../hooks/use-forecast-actions'
import {
  ForecastCueCardTable,
  ForecastTopicTable,
} from './forecast-content-table'
import {
  ForecastFormDialog,
  ForecastImportDialog,
} from './forecast-form-dialog'
import { AddCueCardsDialog, AddTopicsDialog } from './forecast-pickers'

const BACK = { href: route.adminForecasts, label: 'Mọi bộ đề' }

const STATUS_NOTE: Record<ForecastStatus, string> = {
  [FORECAST_STATUS.DRAFT]: 'Bản nháp, người học chưa thấy.',
  [FORECAST_STATUS.PUBLISHED]: 'Người học đang dùng bộ đề này.',
  [FORECAST_STATUS.ARCHIVED]: 'Đang lưu trữ, người học không thấy.',
}

const DIALOG = {
  EDIT: 'edit',
  IMPORT: 'import',
  TOPICS: 'topics',
  CUE_CARDS: 'cue-cards',
} as const

type DialogName = (typeof DIALOG)[keyof typeof DIALOG]

const describeEmptyPlaces = ({
  emptyTopics,
  emptyCueCards,
}: ForecastContent) => {
  const places = [
    emptyTopics > 0 && `${emptyTopics} chủ đề chưa có câu hỏi`,
    emptyCueCards > 0 && `${emptyCueCards} cue card chưa có câu Part 3`,
  ].filter(Boolean)
  return places.length > 0
    ? `Còn ${emptyTopics + emptyCueCards} chỗ trống: ${places.join(' và ')}.`
    : null
}

export function ForecastDetailView({ forecastId }: { forecastId: string }) {
  const router = useRouter()
  const { paramsObj, setQueryParams } = useQueryParams()
  const { data, isLoading } = useAdminForecastDetail(forecastId)
  const { request, confirmProps } = useForecastActions(() =>
    router.replace(route.adminForecasts),
  )
  const [dialog, setDialog] = useState<DialogName | null>(null)

  const forecast = data?.data
  if (!forecast) {
    return <DetailState isLoading={isLoading} noun='bộ đề' back={BACK} />
  }

  const { status, content } = forecast
  const isPublished = status === FORECAST_STATUS.PUBLISHED
  const isEmpty = content.topics + content.cueCards === 0
  const isCueCardTab = paramsObj.part === PART_GROUP.PART2
  const emptyPlaces = describeEmptyPlaces(content)

  const dialogProps = (name: DialogName) => ({
    open: dialog === name,
    onOpenChange: (open: boolean) => setDialog(open ? name : null),
  })

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title={quarterTitle(forecast)}
        description={`${quarterMonths(forecast)}. ${STATUS_NOTE[status]}`}
        back={BACK}
        actions={
          <>
            <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
              <Button
                variant='outline'
                size='touch'
                onClick={() => setDialog(DIALOG.EDIT)}
              >
                <Pencil />
                Sửa thông tin
              </Button>
              {!isPublished && (
                <Button
                  size='touch'
                  onClick={() => request(FORECAST_ACTION.PUBLISH, forecast)}
                  disabled={isEmpty}
                >
                  <Check />
                  Xuất bản
                </Button>
              )}
            </HasPermission>
            <RowActions
              ariaLabel='Tùy chọn khác của bộ đề'
              items={[
                {
                  label: 'Nhập thêm từ JSON',
                  icon: FileJson,
                  permission: PERMISSION.FORECAST.CREATE,
                  onClick: () => setDialog(DIALOG.IMPORT),
                },
                {
                  label: 'Đưa vào lưu trữ',
                  icon: Archive,
                  permission: PERMISSION.FORECAST.UPDATE,
                  hidden: !isPublished,
                  onClick: () => request(FORECAST_ACTION.ARCHIVE, forecast),
                },
                {
                  label: 'Xóa bản nháp',
                  icon: Trash2,
                  permission: PERMISSION.FORECAST.DELETE,
                  variant: 'destructive',
                  hidden: status !== FORECAST_STATUS.DRAFT,
                  onClick: () => request(FORECAST_ACTION.DELETE, forecast),
                },
              ]}
            />
          </>
        }
      />

      {isEmpty ? (
        <EmptyState
          icon={<BookOpen />}
          title='Bộ đề chưa có gì'
          description='Thêm từng phần từ kho câu hỏi, hoặc nhập cả bộ một lần từ JSON. Bộ đề trống thì chưa xuất bản được.'
          action={
            <div className='flex flex-wrap justify-center gap-2.5'>
              <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
                <Button size='touch' onClick={() => setDialog(DIALOG.TOPICS)}>
                  <Plus />
                  Thêm chủ đề
                </Button>
                <Button
                  variant='outline'
                  size='touch'
                  onClick={() => setDialog(DIALOG.CUE_CARDS)}
                >
                  <Plus />
                  Thêm cue card
                </Button>
              </HasPermission>
              <HasPermission permission={PERMISSION.FORECAST.CREATE}>
                <Button
                  variant='outline'
                  size='touch'
                  onClick={() => setDialog(DIALOG.IMPORT)}
                >
                  <FileJson />
                  Nhập từ JSON
                </Button>
              </HasPermission>
            </div>
          }
          className='border-solid'
        />
      ) : (
        <>
          {emptyPlaces && (
            <Alert variant='warning'>
              <AlertDescription>{emptyPlaces}</AlertDescription>
            </Alert>
          )}

          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Tabs
              value={isCueCardTab ? PART_GROUP.PART2 : PART_GROUP.PART1}
              onValueChange={(part) =>
                setQueryParams({
                  part: part === PART_GROUP.PART2 ? part : null,
                  search: null,
                  difficulty: null,
                })
              }
              className='min-w-0 flex-[1_1_16rem] sm:max-w-xs'
            >
              <TabsList variant='solid' aria-label='Phần thi'>
                <TabsTrigger value={PART_GROUP.PART1}>Part 1</TabsTrigger>
                <TabsTrigger value={PART_GROUP.PART2}>Part 2 và 3</TabsTrigger>
              </TabsList>
            </Tabs>
            <HasPermission permission={PERMISSION.FORECAST.UPDATE}>
              <Button
                variant='outline'
                size='touch'
                onClick={() =>
                  setDialog(isCueCardTab ? DIALOG.CUE_CARDS : DIALOG.TOPICS)
                }
              >
                <Plus />
                {isCueCardTab ? 'Thêm cue card' : 'Thêm chủ đề'}
              </Button>
            </HasPermission>
          </div>

          {isCueCardTab ? (
            <ForecastCueCardTable forecast={forecast} />
          ) : (
            <ForecastTopicTable forecast={forecast} />
          )}
        </>
      )}

      <ForecastFormDialog {...dialogProps(DIALOG.EDIT)} forecast={forecast} />
      <ForecastImportDialog
        {...dialogProps(DIALOG.IMPORT)}
        forecast={forecast}
      />
      <AddTopicsDialog
        {...dialogProps(DIALOG.TOPICS)}
        forecastId={forecast.id}
      />
      <AddCueCardsDialog
        {...dialogProps(DIALOG.CUE_CARDS)}
        forecastId={forecast.id}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
