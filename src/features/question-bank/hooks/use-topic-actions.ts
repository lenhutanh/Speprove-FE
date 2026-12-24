import { CONTENT_STATUS, ErrorCodes } from '@/constants'
import { useConfirmAction, type ConfirmTexts } from '@/hooks/use-confirm-action'
import {
  useDeleteTopicMutation,
  useSetTopicStatusMutation,
} from '../question-bank.query'
import type { TopicType } from '../question-bank.type'
import { NEXT_STATUS } from '../question-bank.util'

interface PendingAction {
  topic: TopicType
  isDelete: boolean
}

const describe = ({ topic, isDelete }: PendingAction): ConfirmTexts => {
  if (isDelete) {
    return {
      title: 'Xóa bản nháp này?',
      description: `Chủ đề ${topic.name} sẽ mất hẳn, không lấy lại được.`,
      confirmLabel: 'Xóa chủ đề',
      success: 'Đã xóa chủ đề',
      failure: 'Chưa xóa được chủ đề. Bạn thử lại nhé.',
      failureByCode: {
        [ErrorCodes.CONFLICT]: 'Chỉ xóa được chủ đề còn là bản nháp.',
      },
      variant: 'destructive',
    }
  }
  if (topic.status === CONTENT_STATUS.ACTIVE) {
    return {
      title: `Tạm dừng ${topic.name}?`,
      description:
        'Người học sẽ không thấy chủ đề này trong bộ đề nữa. Các câu hỏi bên trong giữ nguyên trạng thái.',
      confirmLabel: 'Tạm dừng',
      success: `Đã tạm dừng ${topic.name}`,
      failure: 'Chưa tạm dừng được chủ đề. Bạn thử lại nhé.',
    }
  }
  return {
    title: `Kích hoạt ${topic.name}?`,
    description:
      topic.status === CONTENT_STATUS.DRAFT
        ? 'Bạn thêm được câu hỏi vào chủ đề và đưa chủ đề vào bộ đề.'
        : 'Người học sẽ thấy lại chủ đề này trong các bộ đề có nó.',
    confirmLabel: 'Kích hoạt',
    success: `Đã kích hoạt ${topic.name}`,
    failure: 'Chưa kích hoạt được chủ đề. Bạn thử lại nhé.',
  }
}

export const useTopicActions = () => {
  const statusMutation = useSetTopicStatusMutation()
  const deleteMutation = useDeleteTopicMutation()

  const { request, confirmProps } = useConfirmAction<PendingAction>({
    describe,
    run: ({ topic, isDelete }) =>
      isDelete
        ? deleteMutation.mutateAsync(topic.id)
        : statusMutation.mutateAsync({
            id: topic.id,
            body: { status: NEXT_STATUS[topic.status] },
          }),
  })

  return {
    toggleStatus: (topic: TopicType) => request({ topic, isDelete: false }),
    remove: (topic: TopicType) => request({ topic, isDelete: true }),
    confirmProps,
  }
}
