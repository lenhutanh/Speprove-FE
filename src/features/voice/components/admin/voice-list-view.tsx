'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { useVoiceActions } from '@/features/voice/hooks/use-voice-actions'
import { useVoiceFilters } from '@/features/voice/hooks/use-voice-filters'
import { VOICE_PERMISSION } from '@/features/voice/voice.constants'
import { useAdminVoiceListQuery } from '@/features/voice/voice.query'
import type { AdminVoiceType } from '@/features/voice/voice.type'
import { Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useVoiceColumns } from './voice-columns'
import { VoiceFilterBar } from './voice-filter-bar'
import { VoiceFormDialog } from './voice-form-dialog'

export function VoiceListView() {
  const t = useTranslations('voice')
  const filters = useVoiceFilters()
  const { data, isLoading, isError, refetch } = useAdminVoiceListQuery(
    filters.query,
  )
  const { request, confirmProps } = useVoiceActions()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminVoiceType | null>(null)

  const columns = useVoiceColumns({
    onEdit: (voice) => {
      setEditing(voice)
      setFormOpen(true)
    },
    onAction: request,
  })

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Quản lý giọng đọc'
        description='Thêm giọng từ engine, chỉnh tốc độ và cao độ, kích hoạt hoặc tạm dừng giọng, xóa bản nháp và chọn giọng mặc định.'
      />

      <VoiceFilterBar
        filters={filters}
        actions={
          <HasPermission permission={VOICE_PERMISSION.CREATE}>
            <Button onClick={openCreate}>
              <Plus className='size-4' />
              Thêm giọng
            </Button>
          </HasPermission>
        }
      />

      {isError ? (
        <div className='bg-card border-border flex flex-col items-center rounded-xl border p-8 text-center'>
          <p className='text-destructive mb-3 text-sm font-medium'>
            {t('load_error')}
          </p>
          <Button onClick={() => refetch()} variant='outline' size='sm'>
            {t('retry')}
          </Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          isLoading={isLoading}
          emptyTitle={
            filters.hasFilter
              ? 'Không có giọng phù hợp'
              : 'Chưa có giọng đọc nào'
          }
          emptyDescription={
            filters.hasFilter
              ? 'Thử đổi từ khóa hoặc bộ lọc.'
              : 'Thêm giọng từ engine để học viên có thể chọn.'
          }
        />
      )}

      <VoiceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        voice={editing}
      />

      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
