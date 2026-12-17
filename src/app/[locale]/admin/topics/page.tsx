import { PermissionGuard } from '@/components/shared/permission-guard'
import { TopicListView } from '@/features/question-bank/components/admin/topic-list-view'
import { TOPIC_PERMISSION } from '@/features/question-bank/question-bank.constants'

export default function AdminTopicsPage() {
  return (
    <PermissionGuard permission={TOPIC_PERMISSION.LIST}>
      <TopicListView />
    </PermissionGuard>
  )
}
