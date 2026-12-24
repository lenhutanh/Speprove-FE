import { ErrorCodes } from '@/constants'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import {
  useDeletePermissionGroupMutation,
  useDeletePermissionMutation,
} from '../account.query'
import type { AdminPermissionGroup, PermissionItem } from '../permission.type'

export const useSectionDeleteAction = () => {
  const mutation = useDeletePermissionGroupMutation()

  return useConfirmAction<AdminPermissionGroup>({
    describe: ({ name }) => ({
      title: `Xóa mục ${name}?`,
      description: 'Mục này chưa có quyền nào nên xóa được.',
      confirmLabel: 'Xóa mục',
      success: `Đã xóa mục ${name}`,
      failure: 'Chưa xóa được mục này. Bạn thử lại nhé.',
      failureByCode: {
        [ErrorCodes.CONFLICT]: 'Mục này vừa có thêm quyền nên chưa xóa được.',
      },
      variant: 'destructive',
    }),
    run: ({ id }) => mutation.mutateAsync(id),
  })
}

export const usePermissionDeleteAction = () => {
  const mutation = useDeletePermissionMutation()

  return useConfirmAction<PermissionItem>({
    describe: ({ code, groupCount }) => ({
      title: 'Xóa quyền này?',
      description:
        groupCount > 0
          ? `Hệ thống chưa dùng ${code} nên xóa được. ${groupCount} nhóm đang có quyền này cũng sẽ mất nó.`
          : `Hệ thống chưa dùng ${code} và chưa nhóm nào có quyền này.`,
      confirmLabel: 'Xóa quyền',
      success: `Đã xóa quyền ${code}`,
      failure: 'Chưa xóa được quyền. Bạn thử lại nhé.',
      failureByCode: {
        [ErrorCodes.CONFLICT]:
          'Hệ thống đang dùng quyền này nên không xóa được.',
      },
      variant: 'destructive',
    }),
    run: ({ id }) => mutation.mutateAsync(id),
  })
}
