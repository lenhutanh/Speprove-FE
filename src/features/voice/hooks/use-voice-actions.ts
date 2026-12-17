import type { ConfirmDialogProps } from '@/components/shared/confirm-dialog'
import { VOICE_STATUS } from '@/features/voice/voice.constants'
import {
  useDeleteVoiceMutation,
  useSetDefaultVoiceMutation,
  useSetVoiceStatusMutation,
} from '@/features/voice/voice.query'
import type { AdminVoiceType } from '@/features/voice/voice.type'
import { useState } from 'react'
import { toast } from 'sonner'

export const VOICE_ACTION = {
  ENABLE: 'ENABLE',
  DISABLE: 'DISABLE',
  MAKE_DEFAULT: 'MAKE_DEFAULT',
  DELETE: 'DELETE',
} as const

export type VoiceAction = (typeof VOICE_ACTION)[keyof typeof VOICE_ACTION]

type PendingAction = { action: VoiceAction; voice: AdminVoiceType }

const ACTION_TEXTS: Record<
  VoiceAction,
  {
    title: string
    confirmLabel: string
    failure: string
    variant: ConfirmDialogProps['variant']
    description: (name: string) => string
  }
> = {
  [VOICE_ACTION.ENABLE]: {
    title: 'Kích hoạt giọng đọc',
    confirmLabel: 'Kích hoạt',
    failure: 'Không thể kích hoạt giọng đọc',
    variant: 'default',
    description: (name) => `Học viên sẽ có thể chọn giọng "${name}".`,
  },
  [VOICE_ACTION.DISABLE]: {
    title: 'Tạm dừng giọng đọc',
    confirmLabel: 'Tạm dừng',
    failure: 'Không thể tạm dừng giọng đọc',
    variant: 'destructive',
    description: (name) => `Học viên sẽ không thể chọn giọng "${name}" nữa.`,
  },
  [VOICE_ACTION.DELETE]: {
    title: 'Xóa bản nháp giọng đọc',
    confirmLabel: 'Xóa',
    failure: 'Không thể xóa giọng đọc',
    variant: 'destructive',
    description: (name) =>
      `Giọng "${name}" sẽ bị xóa vĩnh viễn và không thể khôi phục.`,
  },
  [VOICE_ACTION.MAKE_DEFAULT]: {
    title: 'Đặt giọng mặc định',
    confirmLabel: 'Đặt mặc định',
    failure: 'Không thể đặt giọng mặc định',
    variant: 'default',
    description: (name) =>
      `Giọng "${name}" sẽ thay giọng mặc định hiện tại cho học viên chưa tự chọn giọng.`,
  },
}

export const useVoiceActions = () => {
  const [pending, setPending] = useState<PendingAction | null>(null)
  const statusMutation = useSetVoiceStatusMutation()
  const defaultMutation = useSetDefaultVoiceMutation()
  const deleteMutation = useDeleteVoiceMutation()

  const run = ({ action, voice }: PendingAction) => {
    if (action === VOICE_ACTION.MAKE_DEFAULT) {
      return defaultMutation.mutateAsync(voice.id)
    }
    if (action === VOICE_ACTION.DELETE) {
      return deleteMutation.mutateAsync(voice.id)
    }
    return statusMutation.mutateAsync({
      id: voice.id,
      body: {
        status:
          action === VOICE_ACTION.ENABLE
            ? VOICE_STATUS.ACTIVE
            : VOICE_STATUS.INACTIVE,
      },
    })
  }

  const confirm = async () => {
    if (!pending) return
    try {
      const res = await run(pending)
      toast.success(res.message || ACTION_TEXTS[pending.action].title)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : ACTION_TEXTS[pending.action].failure,
      )
    }
    setPending(null)
  }

  const isLoading =
    statusMutation.isPending ||
    defaultMutation.isPending ||
    deleteMutation.isPending
  const texts = pending ? ACTION_TEXTS[pending.action] : null

  const confirmProps: ConfirmDialogProps = {
    open: pending !== null,
    onOpenChange: (open) => {
      if (!open && !isLoading) setPending(null)
    },
    title: texts?.title,
    description: pending ? texts?.description(pending.voice.name) : undefined,
    confirmLabel: texts?.confirmLabel ?? '',
    variant: texts?.variant,
    isLoading,
    onConfirm: confirm,
  }

  return {
    request: (action: VoiceAction, voice: AdminVoiceType) =>
      setPending({ action, voice }),
    confirmProps,
  }
}
