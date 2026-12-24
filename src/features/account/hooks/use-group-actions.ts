import { useConfirmAction } from '@/hooks/use-confirm-action'
import { useDeleteGroupMutation } from '../account.query'
import type { AdminGroup } from '../group.type'

export const useGroupDeleteAction = () => {
  const mutation = useDeleteGroupMutation()

  return useConfirmAction<AdminGroup>({
    describe: (group) => ({
      title: 'Xóa nhóm',
      description: `Nhóm "${group.name}" sẽ bị xóa và không thể khôi phục.`,
      confirmLabel: 'Xóa',
      success: `Đã xóa nhóm ${group.name}`,
      failure: 'Chưa xóa được nhóm. Bạn thử lại nhé.',
      variant: 'destructive',
    }),
    run: (group) => mutation.mutateAsync(group.id),
  })
}
