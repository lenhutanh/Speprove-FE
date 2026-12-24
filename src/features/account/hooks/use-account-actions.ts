import { ACCOUNT_STATUS } from '@/features/account/account.constants'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { useSetAccountStatusMutation } from '../account.query'
import type { AdminAccount } from '../account.type'

export const useAccountStatusAction = () => {
  const mutation = useSetAccountStatusMutation()

  return useConfirmAction<AdminAccount>({
    describe: ({ status, fullName }) =>
      status === ACCOUNT_STATUS.ACTIVE
        ? {
            title: `Khóa tài khoản của ${fullName}?`,
            description: `${fullName} sẽ bị đăng xuất ngay và không đăng nhập lại được cho tới khi bạn mở khóa.`,
            confirmLabel: 'Khóa tài khoản',
            cancelLabel: 'Để sau',
            success: `Đã khóa tài khoản của ${fullName}`,
            failure: 'Chưa khóa được tài khoản. Bạn thử lại nhé.',
            variant: 'destructive',
          }
        : {
            title: `Mở khóa cho ${fullName}?`,
            description: `${fullName} sẽ đăng nhập và dùng tiếp được như trước.`,
            confirmLabel: 'Mở khóa',
            success: `Đã mở khóa cho ${fullName}`,
            failure: 'Chưa mở khóa được tài khoản. Bạn thử lại nhé.',
          },
    run: ({ id, status }) =>
      mutation.mutateAsync({
        id,
        body: {
          status:
            status === ACCOUNT_STATUS.ACTIVE
              ? ACCOUNT_STATUS.LOCKED
              : ACCOUNT_STATUS.ACTIVE,
        },
      }),
  })
}
