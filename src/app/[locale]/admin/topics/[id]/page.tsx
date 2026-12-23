import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { QuestionScopeView } from '@/features/question-bank/components/admin/question-scope-view'

export default async function AdminTopicPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard
      permission={[PERMISSION.TOPIC.VIEW, PERMISSION.QUESTION.LIST]}
    >
      <QuestionScopeView kind='topic' id={id} />
    </PermissionGuard>
  )
}
