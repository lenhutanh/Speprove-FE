'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { HasPermission } from '@/components/shared/has-permission'
import { SplitViewSkeleton } from '@/components/shared/split-view'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { FORECAST_STATUS } from '@/constants'
import { Link, useRouter } from '@/i18n/navigation'
import route from '@/routes'
import type { ForecastStatus } from '@/types'
import { Archive, ArrowLeft, Pencil, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  FORECAST_PERMISSION,
  FORECAST_STATUS_FLOW,
  FORECAST_STATUS_TRANSITION_LABELS,
} from '../../forecast.constants'
import {
  useAdminForecastDetail,
  useDeleteForecastMutation,
  useSetForecastStatusMutation,
} from '../../forecast.queries'
import { ForecastHeader, ForecastHeaderSkeleton } from '../forecast-header'
import { ForecastFormDialog } from './forecast-form-dialog'
import { ForecastPart1Panel } from './forecast-part1-panel'
import { ForecastPart23Panel } from './forecast-part23-panel'

interface ForecastDetailViewProps {
  forecastId: string
}

export function ForecastDetailView({ forecastId }: ForecastDetailViewProps) {
  const router = useRouter()
  const { data, isLoading } = useAdminForecastDetail(forecastId)
  const setStatusMutation = useSetForecastStatusMutation()
  const deleteMutation = useDeleteForecastMutation()

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const forecast = data?.data

  const handleStatusChange = async (nextStatus: ForecastStatus) => {
    if (!forecast) return
    try {
      const res = await setStatusMutation.mutateAsync({
        id: forecast.id,
        body: { status: nextStatus },
      })
      toast.success(res.message || 'Cập nhật trạng thái thành công')
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Không thể cập nhật trạng thái',
      )
    }
  }

  const handleDelete = async () => {
    if (!forecast) return
    try {
      const res = await deleteMutation.mutateAsync(forecast.id)
      toast.success(res.message || 'Đã xoá Forecast')
      setDeleteOpen(false)
      router.replace(route.adminForecasts)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Không thể xoá Forecast',
      )
    }
  }

  if (isLoading) {
    return (
      <div className='space-y-6'>
        <Skeleton className='h-8 w-40' />
        <ForecastHeaderSkeleton />
        <Skeleton className='h-10 w-44' />
        <SplitViewSkeleton />
      </div>
    )
  }

  if (!forecast) {
    return (
      <div className='space-y-4'>
        <Button asChild variant='ghost' size='sm'>
          <Link href={route.adminForecasts}>
            <ArrowLeft className='size-4' />
            Quay lại danh sách
          </Link>
        </Button>
        <div className='border-border bg-card text-muted-foreground rounded-lg border p-8 text-center text-sm'>
          Không tìm thấy Forecast.
        </div>
      </div>
    )
  }

  const nextStatuses = FORECAST_STATUS_FLOW[forecast.status] ?? []

  return (
    <div className='min-w-0 space-y-6'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Button asChild variant='ghost' size='sm' className='-ml-2'>
          <Link href={route.adminForecasts}>
            <ArrowLeft className='size-4' />
            Danh sách Forecast
          </Link>
        </Button>

        <div className='flex flex-wrap items-center gap-2'>
          <HasPermission permission={FORECAST_PERMISSION.UPDATE}>
            <Button variant='outline' onClick={() => setEditOpen(true)}>
              <Pencil className='size-4' />
              Chỉnh sửa
            </Button>
            {nextStatuses.map((nextStatus) => (
              <Button
                key={nextStatus}
                variant={
                  nextStatus === FORECAST_STATUS.PUBLISHED
                    ? 'default'
                    : 'outline'
                }
                disabled={setStatusMutation.isPending}
                onClick={() => handleStatusChange(nextStatus)}
              >
                {nextStatus === FORECAST_STATUS.PUBLISHED ? (
                  <Send className='size-4' />
                ) : (
                  <Archive className='size-4' />
                )}
                {FORECAST_STATUS_TRANSITION_LABELS[nextStatus]}
              </Button>
            ))}
          </HasPermission>

          {forecast.status === FORECAST_STATUS.DRAFT && (
            <HasPermission permission={FORECAST_PERMISSION.DELETE}>
              <Button variant='destructive' onClick={() => setDeleteOpen(true)}>
                <Trash2 className='size-4' />
                Xoá nháp
              </Button>
            </HasPermission>
          )}
        </div>
      </div>

      <ForecastHeader
        forecast={forecast}
        badge={<StatusBadge status={forecast.status} />}
      />

      <Tabs defaultValue='part1' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='part1'>Part 1</TabsTrigger>
          <TabsTrigger value='part23'>Part 2 & 3</TabsTrigger>
        </TabsList>

        <TabsContent value='part1'>
          <ForecastPart1Panel forecastId={forecast.id} />
        </TabsContent>

        <TabsContent value='part23'>
          <ForecastPart23Panel forecastId={forecast.id} />
        </TabsContent>
      </Tabs>

      <ForecastFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        forecast={forecast}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title='Xoá Forecast bản nháp'
        description={
          <>
            Bạn có chắc muốn xoá{' '}
            <span className='text-foreground font-medium'>{forecast.name}</span>
            ? Hành động này không thể hoàn tác.
          </>
        }
        confirmLabel='Xoá Forecast'
        variant='destructive'
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
