import { ErrorCodes, FORECAST_STATUS } from '@/constants'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import type { ForecastType } from '@/types'
import {
  useRemoveForecastQuestionMutation,
  useRemoveForecastTopicMutation,
} from '../forecast.queries'
import { quarterTitle } from '../forecast.util'

export interface RemovableItem {
  /** The link between the forecast and the item, not the item itself */
  linkId: string
  isTopic?: boolean
  /** As the title of the dialog names it */
  label: string
  /** What leaves with it, such as "4 câu hỏi của chủ đề này" */
  takesAlong?: string
}

/** Takes something out of a forecast. The bank and the other forecasts keep it. */
export const useRemoveFromForecast = (forecast?: ForecastType) => {
  const removeTopic = useRemoveForecastTopicMutation()
  const removeQuestion = useRemoveForecastQuestionMutation()

  const isPublished = forecast?.status === FORECAST_STATUS.PUBLISHED

  return useConfirmAction<RemovableItem>({
    describe: ({ label, takesAlong }) => ({
      title: `Gỡ ${label} khỏi ${forecast ? quarterTitle(forecast) : 'bộ đề'}?`,
      description: [
        takesAlong && `${takesAlong} cũng rời bộ đề.`,
        'Nội dung vẫn còn trong kho và ở các bộ đề khác.',
        isPublished &&
          'Bộ đề này đã xuất bản, nên người học sẽ không thấy phần này nữa.',
      ]
        .filter(Boolean)
        .join(' '),
      confirmLabel: 'Gỡ khỏi bộ đề',
      success: 'Đã gỡ khỏi bộ đề',
      failure: 'Chưa gỡ được. Bạn thử lại nhé.',
      failureByCode: {
        [ErrorCodes.BUSINESS_RULE_VIOLATION]:
          'Bộ đề đã xuất bản phải còn ít nhất một câu hỏi. Muốn ngừng dùng cả bộ, hãy đưa vào lưu trữ.',
      },
    }),
    run: ({ linkId, isTopic }) =>
      isTopic
        ? removeTopic.mutateAsync(linkId)
        : removeQuestion.mutateAsync(linkId),
  })
}
