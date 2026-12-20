import { PermissionGuard } from '@/components/shared/permission-guard'
import { QUESTION_PERMISSION } from '@/features/question-bank/question-bank.constants'
import { WordQuestionView } from '@/features/vocabulary/components/admin/word-question-view'
import { VOCABULARY_PERMISSION } from '@/features/vocabulary/vocabulary.constants'

export default async function AdminWordPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard
      permission={[VOCABULARY_PERMISSION.LIST, QUESTION_PERMISSION.LIST]}
    >
      <WordQuestionView wordId={id} />
    </PermissionGuard>
  )
}
