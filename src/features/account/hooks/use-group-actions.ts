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
      failure: 'Không thể xóa nhóm',
      variant: 'destructive',
    }),
    run: (group) => mutation.mutateAsync(group.id),
  })
}
