import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { WordQuestionView } from '@/features/vocabulary/components/admin/word-question-view'

export default async function AdminWordPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <PermissionGuard
      permission={[PERMISSION.VOCABULARY.VIEW, PERMISSION.QUESTION.LIST]}
    >
      <WordQuestionView wordId={id} />
    </PermissionGuard>
  )
}
