import { ErrorCodes, FORECAST_STATUS } from '@/constants'
import { useConfirmAction, type ConfirmTexts } from '@/hooks/use-confirm-action'
import type { ForecastType } from '@/types'
import {
  useDeleteForecastMutation,
  useSetForecastStatusMutation,
} from '../forecast.queries'
import { quarterTitle } from '../forecast.util'

export const FORECAST_ACTION = {
  PUBLISH: 'PUBLISH',
  ARCHIVE: 'ARCHIVE',
  DELETE: 'DELETE',
} as const

export type ForecastAction =
  (typeof FORECAST_ACTION)[keyof typeof FORECAST_ACTION]

interface PendingAction {
  action: ForecastAction
  forecast: ForecastType
}

const TEXTS: Record<ForecastAction, (title: string) => ConfirmTexts> = {
  [FORECAST_ACTION.PUBLISH]: (title) => ({
    title: `Xuất bản ${title}?`,
    description:
      'Người học sẽ thấy bộ đề này ngay. Bạn vẫn sửa và thêm nội dung được sau đó.',
    confirmLabel: 'Xuất bản',
    success: `Đã xuất bản ${title}`,
    failure: 'Chưa xuất bản được bộ đề. Bạn thử lại nhé.',
    failureByCode: {
      [ErrorCodes.BUSINESS_RULE_VIOLATION]:
        'Bộ đề cần ít nhất một câu hỏi thì mới xuất bản được.',
    },
  }),
  [FORECAST_ACTION.ARCHIVE]: (title) => ({
    title: `Đưa ${title} vào lưu trữ?`,
    description:
      'Bộ đề sẽ ẩn khỏi trang của người học. Bài họ đã luyện vẫn còn, và bạn xuất bản lại lúc nào cũng được.',
    confirmLabel: 'Lưu trữ',
    success: `Đã đưa ${title} vào lưu trữ`,
    failure: 'Chưa lưu trữ được bộ đề. Bạn thử lại nhé.',
  }),
  [FORECAST_ACTION.DELETE]: (title) => ({
    title: 'Xóa bản nháp này?',
    description: `${title} sẽ mất hẳn. Chủ đề và câu hỏi vẫn còn trong kho.`,
    confirmLabel: 'Xóa bộ đề',
    success: `Đã xóa ${title}`,
    failure: 'Chưa xóa được bộ đề. Bạn thử lại nhé.',
    failureByCode: {
      [ErrorCodes.CONFLICT]: 'Chỉ xóa được bộ đề còn là bản nháp.',
      [ErrorCodes.BUSINESS_RULE_VIOLATION]:
        'Chỉ xóa được bộ đề còn là bản nháp.',
    },
    variant: 'destructive',
  }),
}

export const useForecastActions = (onDeleted?: () => void) => {
  const statusMutation = useSetForecastStatusMutation()
  const deleteMutation = useDeleteForecastMutation()

  const { request, confirmProps } = useConfirmAction<PendingAction>({
    describe: ({ action, forecast }) => TEXTS[action](quarterTitle(forecast)),
    run: async ({ action, forecast }) => {
      if (action === FORECAST_ACTION.DELETE) {
        await deleteMutation.mutateAsync(forecast.id)
        onDeleted?.()
        return
      }
      await statusMutation.mutateAsync({
        id: forecast.id,
        body: {
          status:
            action === FORECAST_ACTION.PUBLISH
              ? FORECAST_STATUS.PUBLISHED
              : FORECAST_STATUS.ARCHIVED,
        },
      })
    },
  })

  return {
    request: (action: ForecastAction, forecast: ForecastType) =>
      request({ action, forecast }),
    confirmProps,
  }
}
