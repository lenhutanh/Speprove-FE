import { PermissionGuard } from '@/components/shared/permission-guard'
import { QuestionScopeView } from '@/features/question-bank/components/admin/question-scope-view'
import { QUESTION_PERMISSION } from '@/features/question-bank/question-bank.constants'

export default async function AdminCueCardPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard permission={QUESTION_PERMISSION.LIST}>
      <QuestionScopeView kind='cue-card' id={id} />
    </PermissionGuard>
  )
}
