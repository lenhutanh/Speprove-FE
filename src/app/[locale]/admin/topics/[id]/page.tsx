import { PermissionGuard } from '@/components/shared/permission-guard'
import { QuestionScopeView } from '@/features/question-bank/components/admin/question-scope-view'
import {
  QUESTION_PERMISSION,
  TOPIC_PERMISSION,
} from '@/features/question-bank/question-bank.constants'

export default async function AdminTopicPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard
      permission={[TOPIC_PERMISSION.LIST, QUESTION_PERMISSION.LIST]}
    >
      <QuestionScopeView kind='topic' id={id} />
    </PermissionGuard>
  )
}
