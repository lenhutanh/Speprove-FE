import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { VocabularyListView } from '@/features/vocabulary/components/admin/vocabulary-list-view'

export default function AdminVocabulariesPage() {
  return (
    <PermissionGuard permission={PERMISSION.VOCABULARY.LIST}>
      <VocabularyListView />
    </PermissionGuard>
  )
}
