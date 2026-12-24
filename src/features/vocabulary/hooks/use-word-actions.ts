import { useConfirmAction, type ConfirmTexts } from '@/hooks/use-confirm-action'
import { VOCABULARY_STATUS } from '../vocabulary.constants'
import {
  useDeleteWordMutation,
  useSetWordStatusMutation,
} from '../vocabulary.query'
import type { AdminVocabulary } from '../vocabulary.type'

interface PendingAction {
  word: AdminVocabulary
  isDelete: boolean
}

const describe = ({ word, isDelete }: PendingAction): ConfirmTexts => {
  const uses = word.questionIds.length

  if (isDelete) {
    return {
      title: `Xóa “${word.text}”?`,
      description:
        uses > 0
          ? `Từ này sẽ bị gỡ khỏi ${uses} câu hỏi và mất hẳn, không lấy lại được.`
          : 'Từ này sẽ mất hẳn, không lấy lại được.',
      confirmLabel: 'Xóa từ',
      success: `Đã xóa “${word.text}”`,
      failure: 'Chưa xóa được từ này. Bạn thử lại nhé.',
      variant: 'destructive',
    }
  }
  if (word.status === VOCABULARY_STATUS.ACTIVE) {
    return {
      title: `Tạm dừng “${word.text}”?`,
      description: 'Người học sẽ không thấy từ này ở câu hỏi nào nữa.',
      confirmLabel: 'Tạm dừng',
      success: `Đã tạm dừng “${word.text}”`,
      failure: 'Chưa tạm dừng được từ này. Bạn thử lại nhé.',
    }
  }
  return {
    title: `Kích hoạt “${word.text}”?`,
    description: 'Người học sẽ thấy lại từ này ở các câu đang gắn nó.',
    confirmLabel: 'Kích hoạt',
    success: `Đã kích hoạt “${word.text}”`,
    failure: 'Chưa kích hoạt được từ này. Bạn thử lại nhé.',
  }
}

export const useWordActions = () => {
  const statusMutation = useSetWordStatusMutation()
  const deleteMutation = useDeleteWordMutation()

  const { request, confirmProps } = useConfirmAction<PendingAction>({
    describe,
    run: ({ word, isDelete }) =>
      isDelete
        ? deleteMutation.mutateAsync(word.id)
        : statusMutation.mutateAsync({
            id: word.id,
            status:
              word.status === VOCABULARY_STATUS.ACTIVE
                ? VOCABULARY_STATUS.INACTIVE
                : VOCABULARY_STATUS.ACTIVE,
          }),
  })

  return {
    toggleStatus: (word: AdminVocabulary) => request({ word, isDelete: false }),
    remove: (word: AdminVocabulary) => request({ word, isDelete: true }),
    confirmProps,
  }
}
