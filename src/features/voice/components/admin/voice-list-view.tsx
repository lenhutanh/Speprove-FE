'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import { useVoiceActions } from '@/features/voice/hooks/use-voice-actions'
import {
  useVoiceFilters,
  VOICE_FILTER_KEYS,
} from '@/features/voice/hooks/use-voice-filters'
import { VOICE_GENDER } from '@/features/voice/voice.constants'
import { useAdminVoiceListQuery } from '@/features/voice/voice.query'
import type { AdminVoiceType } from '@/features/voice/voice.type'
import { AudioLines, Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useVoiceColumns } from './voice-columns'
import { VoiceFormDialog } from './voice-form-dialog'

export function VoiceListView() {
  const t = useTranslations('voice')
  const getAccentLabel = useAccentLabel()
  const { query, accents } = useVoiceFilters()
  const { data, isLoading, isError, refetch } = useAdminVoiceListQuery(query)
  const { request, confirmProps } = useVoiceActions()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminVoiceType | null>(null)

  const openForm = (voice: AdminVoiceType | null) => {
    setEditing(voice)
    setFormOpen(true)
  }

  const columns = useVoiceColumns({ onEdit: openForm, onAction: request })

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Giọng đọc'
        description='Giọng đọc câu hỏi và giọng giám khảo.'
        actions={
          <HasPermission permission={PERMISSION.VOICE.CREATE}>
            <Button size='touch' onClick={() => openForm(null)}>
              <Plus />
              Thêm giọng
            </Button>
          </HasPermission>
        }
      />

      <FilterBar searchPlaceholder='Tìm theo tên'>
        <FilterSelect
          param='locale'
          label='Giọng vùng'
          allLabel='Mọi giọng vùng'
          options={accents.map((accent) => ({
            value: accent,
            label: getAccentLabel(accent),
          }))}
        />
        <FilterSelect
          param='gender'
          label='Giới tính'
          allLabel='Nam và nữ'
          options={Object.values(VOICE_GENDER).map((gender) => ({
            value: gender,
            label: t(`gender.${gender}`),
          }))}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun='giọng'
        filterKeys={VOICE_FILTER_KEYS}
        emptyIcon={<AudioLines />}
        emptyDescription='Thêm giọng để người học chọn.'
      />

      <VoiceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        voice={editing}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
