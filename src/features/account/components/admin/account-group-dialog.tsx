'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  useAdminGroupListQuery,
  useSetAccountGroupMutation,
} from '../../account.query'
import type { AdminAccount } from '../../account.type'
import { useCanHold } from '../../hooks/use-can-hold'

interface AccountGroupDialogProps {
  account: AdminAccount | null
  onOpenChange: (open: boolean) => void
}

export function AccountGroupDialog({
  account,
  onOpenChange,
}: AccountGroupDialogProps) {
  const groups = useAdminGroupListQuery().data?.data ?? []
  const mutation = useSetAccountGroupMutation()
  const { canHold } = useCanHold()
  const [picked, setPicked] = useState<string | null>(null)

  const groupId = picked ?? account?.group.id ?? ''
  const isChanged = Boolean(account) && groupId !== account?.group.id

  const handleOpenChange = (open: boolean) => {
    if (mutation.isPending) return
    if (!open) setPicked(null)
    onOpenChange(open)
  }

  const save = async () => {
    if (!account) return
    try {
      const res = await mutation.mutateAsync({
        id: account.id,
        body: { groupId },
      })
      toast.success(res.message || 'Đã đổi nhóm')
      handleOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể đổi nhóm')
    }
  }

  return (
    <Dialog open={Boolean(account)} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Đổi nhóm</DialogTitle>
          <DialogDescription>
            {account?.fullName} sẽ bị đăng xuất và nhận quyền của nhóm mới ở lần
            đăng nhập kế tiếp.
          </DialogDescription>
        </DialogHeader>

        <Select value={groupId} onValueChange={setPicked}>
          <SelectTrigger className='w-full' aria-label='Nhóm mới'>
            <SelectValue placeholder='Chọn nhóm' />
          </SelectTrigger>
          <SelectContent>
            {groups.map((group) => (
              <SelectItem
                key={group.id}
                value={group.id}
                disabled={!canHold(group.permissions)}
              >
                {group.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => handleOpenChange(false)}
            disabled={mutation.isPending}
          >
            Huỷ
          </Button>
          <Button onClick={save} disabled={mutation.isPending || !isChanged}>
            {mutation.isPending && <Loader2 className='size-4 animate-spin' />}
            Lưu thay đổi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
