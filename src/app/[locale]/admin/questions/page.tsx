import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { QuestionListView } from '@/features/question-bank/components/admin/question-list-view'

export default function AdminQuestionsPage() {
  return (
    <PermissionGuard permission={PERMISSION.QUESTION.LIST}>
      <QuestionListView />
    </PermissionGuard>
  )
}
