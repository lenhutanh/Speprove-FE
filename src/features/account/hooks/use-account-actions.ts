import { ACCOUNT_STATUS } from '@/features/account/account.constants'
import { useConfirmAction } from '@/hooks/use-confirm-action'
import { useSetAccountStatusMutation } from '../account.query'
import type { AdminAccount } from '../account.type'

export const useAccountStatusAction = () => {
  const mutation = useSetAccountStatusMutation()

  return useConfirmAction<AdminAccount>({
    describe: (account) =>
      account.status === ACCOUNT_STATUS.ACTIVE
        ? {
            title: 'Khóa tài khoản',
            description: `"${account.fullName}" sẽ bị đăng xuất ngay và không đăng nhập lại được cho đến khi mở khóa.`,
            confirmLabel: 'Khóa',
            success: 'Đã khóa tài khoản',
            failure: 'Chưa khóa được tài khoản. Bạn thử lại nhé.',
            variant: 'destructive',
          }
        : {
            title: 'Mở khóa tài khoản',
            description: `"${account.fullName}" sẽ đăng nhập lại được.`,
            confirmLabel: 'Mở khóa',
            success: 'Đã mở khóa tài khoản',
            failure: 'Chưa mở khóa được tài khoản. Bạn thử lại nhé.',
          },
    run: (account) =>
      mutation.mutateAsync({
        id: account.id,
        body: {
          status:
            account.status === ACCOUNT_STATUS.ACTIVE
              ? ACCOUNT_STATUS.LOCKED
              : ACCOUNT_STATUS.ACTIVE,
        },
      }),
  })
}
