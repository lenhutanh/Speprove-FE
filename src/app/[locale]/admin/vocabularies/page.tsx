import { PermissionGuard } from '@/components/shared/permission-guard'
import { VocabularyListView } from '@/features/vocabulary/components/admin/vocabulary-list-view'
import { VOCABULARY_PERMISSION } from '@/features/vocabulary/vocabulary.constants'

export default function AdminVocabulariesPage() {
  return (
    <PermissionGuard permission={VOCABULARY_PERMISSION.LIST}>
      <VocabularyListView />
    </PermissionGuard>
  )
}
