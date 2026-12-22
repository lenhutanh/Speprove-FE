import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { TopicListView } from '@/features/question-bank/components/admin/topic-list-view'

export default function AdminTopicsPage() {
  return (
    <PermissionGuard permission={PERMISSION.TOPIC.LIST}>
      <TopicListView />
    </PermissionGuard>
  )
}
