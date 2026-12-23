import { PermissionGuard } from '@/components/shared/permission-guard'
import { PERMISSION } from '@/constants/permission'
import { VoiceListView } from '@/features/voice/components/admin/voice-list-view'

export default function AdminVoicesPage() {
  return (
    <PermissionGuard permission={PERMISSION.VOICE.LIST}>
      <VoiceListView />
    </PermissionGuard>
  )
}
