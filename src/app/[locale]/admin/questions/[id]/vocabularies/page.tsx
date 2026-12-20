import { PermissionGuard } from '@/components/shared/permission-guard'
import { QUESTION_PERMISSION } from '@/features/question-bank/question-bank.constants'
import { QuestionVocabularyView } from '@/features/vocabulary/components/admin/question-vocabulary-view'
import { VOCABULARY_PERMISSION } from '@/features/vocabulary/vocabulary.constants'

export default async function AdminQuestionVocabularyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard
      permission={[VOCABULARY_PERMISSION.LIST, QUESTION_PERMISSION.LIST]}
    >
      <QuestionVocabularyView questionId={id} />
    </PermissionGuard>
  )
}
