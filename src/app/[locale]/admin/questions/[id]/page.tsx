import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { QuestionScopeView } from '@/features/question-bank/components/admin/question-scope-view'

export default async function AdminCueCardPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard
      permission={[PERMISSION.QUESTION.VIEW, PERMISSION.QUESTION.LIST]}
    >
      <QuestionScopeView kind='cue-card' id={id} />
    </PermissionGuard>
  )
}
