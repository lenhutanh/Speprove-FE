'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { HasPermission } from '@/components/shared/has-permission'
import { Button } from '@/components/ui/button'
import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { Check } from 'lucide-react'
import {
  useActivateDraftsMutation,
  useQuestionListQuery,
} from '../../question-bank.query'
import type { QuestionScope } from '../../question-bank.type'

interface ActivateDraftsButtonProps {
  scope: QuestionScope
  /** The topic or the cue card, as the dialog names it */
  parentName: string
}

/** Shown only while the topic or the cue card still has drafts. */
export function ActivateDraftsButton({
  scope,
  parentName,
}: ActivateDraftsButtonProps) {
  const activateMutation = useActivateDraftsMutation()
  const draftsQuery = useQuestionListQuery({
    ...scope,
    status: CONTENT_STATUS.DRAFT,
    limit: 1,
  })
  const drafts = draftsQuery.data?.meta?.total ?? 0

  const { request, confirmProps } = useConfirmAction<number>({
    describe: (count) => ({
      title: `Kích hoạt ${count} bản nháp?`,
      description: `Mọi câu đang là bản nháp trong ${parentName} sẽ được kích hoạt. Câu đang tạm dừng giữ nguyên.`,
      confirmLabel: `Kích hoạt cả ${count}`,
      success: `Đã kích hoạt ${count} câu hỏi`,
      failure: 'Chưa kích hoạt được các bản nháp. Bạn thử lại nhé.',
    }),
    run: () => activateMutation.mutateAsync(scope),
  })

  return (
    <>
      {drafts > 0 && (
        <HasPermission permission={PERMISSION.QUESTION.UPDATE}>
          <Button
            variant='outline'
            size='touch'
            onClick={() => request(drafts)}
          >
            <Check />
            Kích hoạt {drafts} bản nháp
          </Button>
        </HasPermission>
      )}
      <ConfirmDialog {...confirmProps} />
    </>
  )
}
