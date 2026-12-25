import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { ThemeListView } from '@/features/question-bank/components/admin/theme-list-view'

export default function AdminThemesPage() {
  return (
    <PermissionGuard permission={PERMISSION.THEME.LIST}>
      <ThemeListView />
    </PermissionGuard>
  )
}
