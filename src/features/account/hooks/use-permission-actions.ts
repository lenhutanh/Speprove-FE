import { useConfirmAction } from '@/hooks/use-confirm-action'
import {
  useDeletePermissionGroupMutation,
  useDeletePermissionMutation,
} from '../account.query'
import type { Permission } from '../group.type'
import type { AdminPermissionGroup } from '../permission.type'

export const usePermissionGroupDeleteAction = () => {
  const mutation = useDeletePermissionGroupMutation()

  return useConfirmAction<AdminPermissionGroup>({
    describe: (group) => ({
      title: 'Xóa nhóm quyền',
      description: `Nhóm quyền "${group.name}" sẽ bị xóa và không thể khôi phục.`,
      confirmLabel: 'Xóa',
      success: `Đã xóa nhóm quyền ${group.name}`,
      failure: 'Chưa xóa được nhóm quyền. Bạn thử lại nhé.',
      variant: 'destructive',
    }),
    run: (group) => mutation.mutateAsync(group.id),
  })
}

export const usePermissionDeleteAction = () => {
  const mutation = useDeletePermissionMutation()

  return useConfirmAction<Pick<Permission, 'id' | 'code' | 'groupCount'>>({
    describe: (permission) => ({
      title: 'Xóa quyền',
      description: `Quyền "${permission.code}" sẽ bị xóa và gỡ khỏi ${permission.groupCount} nhóm đang giữ nó.`,
      confirmLabel: 'Xóa',
      success: `Đã xóa quyền ${permission.code}`,
      failure: 'Chưa xóa được quyền. Bạn thử lại nhé.',
      variant: 'destructive',
    }),
    run: (permission) => mutation.mutateAsync(permission.id),
  })
}
