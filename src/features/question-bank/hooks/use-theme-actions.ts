import { CONTENT_STATUS, ErrorCodes } from '@/constants'
import { useConfirmAction, type ConfirmTexts } from '@/hooks/use-confirm-action'
import { describeFailure } from '@/utils/failure-text.util'
import { toast } from 'sonner'
import {
  useSetThemeOrderMutation,
  useSetThemeStatusMutation,
} from '../question-bank.query'
import type { ThemeType } from '../question-bank.type'

const describe = ({ name, status }: ThemeType): ConfirmTexts =>
  status === CONTENT_STATUS.ACTIVE
    ? {
        title: `Ẩn ${name}?`,
        description:
          'Các chặng mới sẽ bỏ qua chủ đề lớn này. Chủ đề và cue card bên trong giữ nguyên.',
        confirmLabel: 'Ẩn chủ đề lớn',
        success: `Đã ẩn ${name}`,
        failure: 'Chưa ẩn được. Bạn thử lại nhé.',
      }
    : {
        title: `Hiện lại ${name}?`,
        description: 'Các chặng mới sẽ học chủ đề lớn này theo đúng thứ tự.',
        confirmLabel: 'Hiện lại',
        success: `Đã hiện lại ${name}`,
        failure: 'Chưa hiện lại được. Bạn thử lại nhé.',
      }

export const useThemeActions = (themes: ThemeType[]) => {
  const statusMutation = useSetThemeStatusMutation()
  const orderMutation = useSetThemeOrderMutation()

  const { request, confirmProps } = useConfirmAction<ThemeType>({
    describe,
    run: ({ id, status }) =>
      statusMutation.mutateAsync({
        id,
        body: {
          status:
            status === CONTENT_STATUS.ACTIVE
              ? CONTENT_STATUS.INACTIVE
              : CONTENT_STATUS.ACTIVE,
        },
      }),
  })

  const move = async (index: number, step: 1 | -1) => {
    const ids = themes.map((theme) => theme.id)
    ;[ids[index], ids[index + step]] = [ids[index + step], ids[index]]
    try {
      await orderMutation.mutateAsync(ids)
    } catch (error) {
      toast.error(
        describeFailure(error, 'Chưa chuyển được. Bạn thử lại nhé.', {
          [ErrorCodes.CONFLICT]:
            'Danh sách vừa thay đổi. Bạn xem lại rồi chuyển lần nữa nhé.',
        }),
      )
    }
  }

  return {
    toggleStatus: request,
    move,
    isMoving: orderMutation.isPending,
    confirmProps,
  }
}
