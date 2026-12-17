import { PermissionGuard } from '@/components/shared/permission-guard'
import { VoiceListView } from '@/features/voice/components/admin/voice-list-view'
import { VOICE_PERMISSION } from '@/features/voice/voice.constants'

export default function AdminVoicesPage() {
  return (
    <PermissionGuard permission={VOICE_PERMISSION.LIST}>
      <VoiceListView />
    </PermissionGuard>
  )
}
