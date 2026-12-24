import { ErrorCodes } from '@/constants'
import { VOICE_STATUS } from '@/features/voice/voice.constants'
import {
  useDeleteVoiceMutation,
  useSetDefaultVoiceMutation,
  useSetVoiceStatusMutation,
} from '@/features/voice/voice.query'
import type { AdminVoiceType } from '@/features/voice/voice.type'
import { useConfirmAction, type ConfirmTexts } from '@/hooks/use-confirm-action'

export const VOICE_ACTION = {
  ENABLE: 'ENABLE',
  DISABLE: 'DISABLE',
  MAKE_DEFAULT: 'MAKE_DEFAULT',
  DELETE: 'DELETE',
} as const

export type VoiceAction = (typeof VOICE_ACTION)[keyof typeof VOICE_ACTION]

interface PendingAction {
  action: VoiceAction
  voice: AdminVoiceType
}

const TEXTS: Record<VoiceAction, (name: string) => ConfirmTexts> = {
  [VOICE_ACTION.ENABLE]: (name) => ({
    title: `Kích hoạt giọng ${name}?`,
    description: 'Người học sẽ chọn được giọng này.',
    confirmLabel: 'Kích hoạt',
    success: `Đã kích hoạt giọng ${name}`,
    failure: 'Chưa kích hoạt được giọng này. Bạn thử lại nhé.',
  }),
  [VOICE_ACTION.DISABLE]: (name) => ({
    title: `Tạm dừng giọng ${name}?`,
    description:
      'Người học không chọn được giọng này nữa. Ai đang dùng sẽ nghe giọng mặc định.',
    confirmLabel: 'Tạm dừng',
    success: `Đã tạm dừng giọng ${name}`,
    failure: 'Chưa tạm dừng được giọng này. Bạn thử lại nhé.',
    failureByCode: {
      [ErrorCodes.BAD_REQUEST]:
        'Đây là giọng mặc định. Đặt giọng khác làm mặc định trước đã.',
    },
  }),
  [VOICE_ACTION.MAKE_DEFAULT]: (name) => ({
    title: `Đặt ${name} làm giọng mặc định?`,
    description: 'Người học chưa chọn giọng riêng sẽ nghe giọng này.',
    confirmLabel: 'Đặt mặc định',
    success: `${name} là giọng mặc định`,
    failure: 'Chưa đổi được giọng mặc định. Bạn thử lại nhé.',
  }),
  [VOICE_ACTION.DELETE]: (name) => ({
    title: 'Xóa bản nháp này?',
    description: `Giọng ${name} sẽ mất hẳn, không lấy lại được.`,
    confirmLabel: 'Xóa giọng',
    success: `Đã xóa giọng ${name}`,
    failure: 'Chưa xóa được giọng này. Bạn thử lại nhé.',
    variant: 'destructive',
  }),
}

export const useVoiceActions = () => {
  const statusMutation = useSetVoiceStatusMutation()
  const defaultMutation = useSetDefaultVoiceMutation()
  const deleteMutation = useDeleteVoiceMutation()

  const { request, confirmProps } = useConfirmAction<PendingAction>({
    describe: ({ action, voice }) => TEXTS[action](voice.name),
    run: ({ action, voice }) => {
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
    },
  })

  return {
    request: (action: VoiceAction, voice: AdminVoiceType) =>
      request({ action, voice }),
    confirmProps,
  }
}
