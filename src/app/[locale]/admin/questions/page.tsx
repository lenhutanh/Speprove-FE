import { PermissionGuard } from '@/components/shared/permission-guard'
import { QuestionListView } from '@/features/question-bank/components/admin/question-list-view'
import { QUESTION_PERMISSION } from '@/features/question-bank/question-bank.constants'

export default function AdminQuestionsPage() {
  return (
    <PermissionGuard permission={QUESTION_PERMISSION.LIST}>
      <QuestionListView />
    </PermissionGuard>
  )
}
