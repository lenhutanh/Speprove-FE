import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { TopicDetailView } from '@/features/question-bank/components/admin/topic-detail-view'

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
      <TopicDetailView topicId={id} />
    </PermissionGuard>
  )
}
