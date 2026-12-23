import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { QuestionVocabularyView } from '@/features/vocabulary/components/admin/question-vocabulary-view'

export default async function AdminQuestionVocabularyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard
      permission={[PERMISSION.VOCABULARY.LIST, PERMISSION.QUESTION.VIEW]}
    >
      <QuestionVocabularyView questionId={id} />
    </PermissionGuard>
  )
}
