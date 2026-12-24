import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { CueCardDetailView } from '@/features/question-bank/components/admin/cue-card-detail-view'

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
      <CueCardDetailView questionId={id} />
    </PermissionGuard>
  )
}
