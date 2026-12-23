'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { PERMISSION } from '@/constants/permission'
import { CONTENT_STATUS_LABEL } from '@/features/question-bank/question-bank.constants'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import {
  VOICE_ACTION,
  type VoiceAction,
} from '@/features/voice/hooks/use-voice-actions'
import { useVoiceSample } from '@/features/voice/hooks/use-voice-sample'
import { VOICE_STATUS } from '@/features/voice/voice.constants'
import type { AdminVoiceType } from '@/features/voice/voice.type'
import { Pencil, Power, PowerOff, Star, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface UseVoiceColumnsParams {
  onEdit: (voice: AdminVoiceType) => void
  onAction: (action: VoiceAction, voice: AdminVoiceType) => void
}

export const getVoiceActionItems = (
  voice: AdminVoiceType,
  { onEdit, onAction }: UseVoiceColumnsParams,
): RowActionItem[] => {
  const isActive = voice.status === VOICE_STATUS.ACTIVE

  return [
    {
      label: 'Chỉnh sửa',
      icon: Pencil,
      permission: PERMISSION.VOICE.UPDATE,
      onClick: () => onEdit(voice),
    },
    {
      label: isActive ? 'Tạm dừng' : 'Kích hoạt',
      icon: isActive ? PowerOff : Power,
      permission: PERMISSION.VOICE.UPDATE,
      hidden: voice.isDefault,
      onClick: () =>
        onAction(isActive ? VOICE_ACTION.DISABLE : VOICE_ACTION.ENABLE, voice),
    },
    {
      label: 'Xóa bản nháp',
      icon: Trash2,
      permission: PERMISSION.VOICE.DELETE,
      variant: 'destructive',
      hidden: voice.status !== VOICE_STATUS.DRAFT,
      onClick: () => onAction(VOICE_ACTION.DELETE, voice),
    },
    {
      label: 'Đặt mặc định',
      icon: Star,
      permission: PERMISSION.VOICE.UPDATE,
      hidden: voice.isDefault || !isActive,
      onClick: () => onAction(VOICE_ACTION.MAKE_DEFAULT, voice),
    },
  ]
}

export const useVoiceColumns = (
  params: UseVoiceColumnsParams,
): DataTableColumn<AdminVoiceType>[] => {
  const t = useTranslations('voice')
  const getAccentLabel = useAccentLabel()
  const resolveSample = useVoiceSample()

  return [
    {
      id: 'index',
      header: '#',
      headerClassName: 'w-12 text-center',
      cellClassName: 'text-muted-foreground text-center',
      cell: (_, index) => index + 1,
    },
    {
      id: 'name',
      header: 'Tên giọng',
      cell: (voice) => (
        <div className='flex items-center gap-2 font-medium'>
          <span className='truncate'>{voice.name}</span>
          {voice.isDefault && <Badge variant='outline'>Mặc định</Badge>}
        </div>
      ),
    },
    {
      id: 'voiceCode',
      header: 'Mã giọng',
      cell: (voice) => (
        <span className='text-muted-foreground text-xs'>{voice.voiceCode}</span>
      ),
    },
    {
      id: 'gender',
      header: 'Giới tính',
      cell: (voice) => t(`gender.${voice.gender}`),
    },
    {
      id: 'accent',
      header: 'Giọng vùng',
      cell: (voice) => getAccentLabel(voice.locale),
    },
    { id: 'speed', header: 'Tốc độ', cell: (voice) => voice.speed },
    { id: 'pitch', header: 'Cao độ', cell: (voice) => voice.pitch },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (voice) => (
        <StatusBadge
          status={voice.status}
          label={CONTENT_STATUS_LABEL[voice.status]}
        />
      ),
    },
    {
      id: 'sample',
      header: 'Nghe thử',
      cell: (voice) => (
        <AudioPlayer
          resolveUrl={() => resolveSample(voice.id)}
          variant='minimal'
          iconVariant='volume'
        />
      ),
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      headerClassName: 'w-12',
      cell: (voice) => (
        <RowActions items={getVoiceActionItems(voice, params)} />
      ),
    },
  ]
}
