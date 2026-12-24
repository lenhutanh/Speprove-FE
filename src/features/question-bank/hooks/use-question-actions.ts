import { CONTENT_STATUS, ErrorCodes, PART_KIND } from '@/constants'
import { useConfirmAction, type ConfirmTexts } from '@/hooks/use-confirm-action'
import {
  useDeleteQuestionMutation,
  useSetQuestionStatusMutation,
} from '../question-bank.query'
import type { QuestionType } from '../question-bank.type'
import { NEXT_STATUS } from '../question-bank.util'

interface PendingAction {
  question: QuestionType
  isDelete: boolean
}

const describe = ({ question, isDelete }: PendingAction): ConfirmTexts => {
  const isCueCard = question.part === PART_KIND.TWO
  const noun = isCueCard ? 'cue card' : 'câu hỏi'

  if (isDelete) {
    return {
      title: 'Xóa bản nháp này?',
      description: `${isCueCard ? 'Cue card' : 'Câu hỏi'} sẽ mất hẳn, không lấy lại được.`,
      confirmLabel: `Xóa ${noun}`,
      success: `Đã xóa ${noun}`,
      failure: `Chưa xóa được ${noun}. Bạn thử lại nhé.`,
      failureByCode: {
        [ErrorCodes.CONFLICT]: isCueCard
          ? 'Cue card này đang có câu Part 3, hoặc không còn là bản nháp.'
          : 'Chỉ xóa được câu còn là bản nháp.',
      },
      variant: 'destructive',
    }
  }
  if (question.status === CONTENT_STATUS.ACTIVE) {
    return {
      title: `Tạm dừng ${noun} này?`,
      description: `Người học sẽ không gặp ${noun} này trong mọi bộ đề và bài thi thử. Bạn kích hoạt lại lúc nào cũng được.`,
      confirmLabel: 'Tạm dừng',
      success: `Đã tạm dừng ${noun}`,
      failure: `Chưa tạm dừng được ${noun}. Bạn thử lại nhé.`,
    }
  }
  return {
    title: `Kích hoạt ${noun} này?`,
    description:
      question.status === CONTENT_STATUS.DRAFT
        ? `Bạn đưa được ${noun} vào bộ đề và gắn từ vựng cho nó.`
        : `Người học sẽ gặp lại ${noun} này trong các bộ đề có nó.`,
    confirmLabel: 'Kích hoạt',
    success: `Đã kích hoạt ${noun}`,
    failure: `Chưa kích hoạt được ${noun}. Bạn thử lại nhé.`,
  }
}

export const useQuestionActions = () => {
  const statusMutation = useSetQuestionStatusMutation()
  const deleteMutation = useDeleteQuestionMutation()

  const { request, confirmProps } = useConfirmAction<PendingAction>({
    describe,
    run: ({ question, isDelete }) =>
      isDelete
        ? deleteMutation.mutateAsync(question.id)
        : statusMutation.mutateAsync({
            id: question.id,
            body: { status: NEXT_STATUS[question.status] },
          }),
  })

  return {
    toggleStatus: (question: QuestionType) =>
      request({ question, isDelete: false }),
    remove: (question: QuestionType) => request({ question, isDelete: true }),
    confirmProps,
  }
}
