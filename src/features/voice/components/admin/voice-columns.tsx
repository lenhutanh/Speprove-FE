'use client'

import { SoundButton } from '@/components/shared/audio-player'
import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { StatusBadge, ToneBadge } from '@/components/shared/status-badge'
import { PERMISSION } from '@/constants/permission'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import {
  VOICE_ACTION,
  type VoiceAction,
} from '@/features/voice/hooks/use-voice-actions'
import { useVoiceSample } from '@/features/voice/hooks/use-voice-sample'
import { VOICE_STATUS } from '@/features/voice/voice.constants'
import type { AdminVoiceType } from '@/features/voice/voice.type'
import { Check, Pause, Pencil, Star, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface VoiceColumnHandlers {
  onEdit: (voice: AdminVoiceType) => void
  onAction: (action: VoiceAction, voice: AdminVoiceType) => void
}

export const getVoiceActionItems = (
  voice: AdminVoiceType,
  { onEdit, onAction }: VoiceColumnHandlers,
): RowActionItem[] => {
  const isActive = voice.status === VOICE_STATUS.ACTIVE

  return [
    {
      label: 'Sửa',
      icon: Pencil,
      permission: PERMISSION.VOICE.UPDATE,
      onClick: () => onEdit(voice),
    },
    {
      label: 'Đặt làm mặc định',
      icon: Star,
      permission: PERMISSION.VOICE.UPDATE,
      hidden: voice.isDefault || !isActive,
      onClick: () => onAction(VOICE_ACTION.MAKE_DEFAULT, voice),
    },
    {
      label: isActive ? 'Tạm dừng' : 'Kích hoạt',
      icon: isActive ? Pause : Check,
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
  ]
}

export const useVoiceColumns = (
  handlers: VoiceColumnHandlers,
): DataTableColumn<AdminVoiceType>[] => {
  const t = useTranslations('voice')
  const getAccentLabel = useAccentLabel()
  const resolveSample = useVoiceSample()

  return [
    {
      id: 'name',
      header: 'Tên giọng',
      cell: (voice) => (
        <div className='space-y-0.5'>
          <div className='flex flex-wrap items-center gap-2'>
            {voice.name}
            {voice.isDefault && <ToneBadge tone='good'>Mặc định</ToneBadge>}
          </div>
          <p className='text-muted-foreground hidden text-sm font-normal md:block'>
            {voice.voiceCode}
          </p>
        </div>
      ),
    },
    {
      id: 'gender',
      header: 'Giới tính',
      wideOnly: true,
      cell: (voice) => t(`gender.${voice.gender}`),
    },
    {
      id: 'accent',
      header: 'Giọng vùng',
      wideOnly: true,
      cell: (voice) => getAccentLabel(voice.locale),
    },
    {
      id: 'speed',
      header: 'Tốc độ',
      wideOnly: true,
      cell: (voice) => voice.speed,
    },
    {
      id: 'pitch',
      header: 'Cao độ',
      wideOnly: true,
      cell: (voice) => voice.pitch,
    },
    {
      id: 'sample',
      header: 'Nghe thử',
      cell: (voice) => (
        <SoundButton
          label={`Nghe thử giọng ${voice.name}`}
          resolveUrl={() => resolveSample(voice.id)}
          className='size-11'
        />
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (voice) => <StatusBadge status={voice.status} />,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (voice) => (
        <RowActions
          ariaLabel={`Tùy chọn của ${voice.name}`}
          items={getVoiceActionItems(voice, handlers)}
        />
      ),
    },
  ]
}
