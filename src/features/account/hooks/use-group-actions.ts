import { ErrorCodes } from '@/constants'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { useDeleteGroupMutation } from '../account.query'
import type { AdminGroup } from '../group.type'

export const useGroupDeleteAction = () => {
  const mutation = useDeleteGroupMutation()

  return useConfirmAction<AdminGroup>({
    describe: ({ name }) => ({
      title: `Xóa nhóm ${name}?`,
      description:
        'Nhóm này không còn thành viên nào nên xóa được. Các quyền vẫn còn trong danh mục.',
      confirmLabel: 'Xóa nhóm',
      success: `Đã xóa nhóm ${name}`,
      failure: 'Chưa xóa được nhóm. Bạn thử lại nhé.',
      failureByCode: {
        [ErrorCodes.CONFLICT]:
          'Nhóm vừa có thêm thành viên nên chưa xóa được. Chuyển họ sang nhóm khác trước.',
      },
      variant: 'destructive',
    }),
    run: ({ id }) => mutation.mutateAsync(id),
  })
}
