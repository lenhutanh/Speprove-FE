'use client'

import { Form, FormInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CREDIT_PACKAGE_LIMITS } from '@/features/billing/credit-package.constants'
import {
  useCreateCreditPackageMutation,
  useUpdateCreditPackageMutation,
} from '@/features/billing/credit-package.query'
import {
  creditPackageSchema,
  type CreditPackageFormValues,
} from '@/features/billing/credit-package.schema'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'
import { formatVnd } from '@/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

interface CreditPackageFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item?: AdminCreditPackage | null
}

const CREATE_VALUES: CreditPackageFormValues = {
  amount: 10000,
  bonusPercent: 0,
}

export function CreditPackageFormDialog({
  open,
  onOpenChange,
  item,
}: CreditPackageFormDialogProps) {
  const isEdit = Boolean(item)
  const createMutation = useCreateCreditPackageMutation()
  const updateMutation = useUpdateCreditPackageMutation()

  const form = useForm<CreditPackageFormValues>({
    resolver: zodResolver(creditPackageSchema),
    values: item
      ? { amount: item.amount, bonusPercent: item.bonusPercent }
      : CREATE_VALUES,
  })

  const { isDirty } = form.formState
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) form.reset()
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: CreditPackageFormValues) => {
    if (item) {
      const res = await updateMutation.mutateAsync({
        id: item.id,
        body: values,
      })
      toast.success(res.message || 'Cập nhật gói credit thành công')
    } else {
      await createMutation.mutateAsync(values)
      toast.success(
        'Đã thêm gói. Gói đang là bản nháp, hãy kích hoạt để học viên mua được.',
      )
    }
    onOpenChange(false)
    form.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa gói credit' : 'Thêm gói credit'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Thay đổi chỉ áp dụng cho các lần mua sau, giao dịch đã tạo giữ nguyên credit đã lưu.'
              : 'Gói mới là bản nháp, kích hoạt để học viên mua được. Số credit nhận được hiện trong danh sách sau khi lưu.'}
          </DialogDescription>
        </DialogHeader>

        <Form form={form} onSubmit={onSubmit} className='space-y-4'>
          <FormInput
            control={form.control}
            name='amount'
            label='Giá (đ)'
            type='number'
            step={CREDIT_PACKAGE_LIMITS.AMOUNT_STEP}
            min={CREDIT_PACKAGE_LIMITS.AMOUNT_MIN}
            max={CREDIT_PACKAGE_LIMITS.AMOUNT_MAX}
            description={`Từ ${formatVnd(CREDIT_PACKAGE_LIMITS.AMOUNT_MIN)} đến ${formatVnd(CREDIT_PACKAGE_LIMITS.AMOUNT_MAX)}, chia hết cho ${CREDIT_PACKAGE_LIMITS.AMOUNT_STEP}`}
            required
          />
          <FormInput
            control={form.control}
            name='bonusPercent'
            label='Tặng thêm (%)'
            type='number'
            step={1}
            min={0}
            max={CREDIT_PACKAGE_LIMITS.BONUS_PERCENT_MAX}
            description={`Số nguyên từ 0 đến ${CREDIT_PACKAGE_LIMITS.BONUS_PERCENT_MAX}`}
            required
          />

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Huỷ
            </Button>
            <Button
              type='submit'
              disabled={isSubmitting || (isEdit && !isDirty)}
            >
              {isSubmitting && <Loader2 className='size-4 animate-spin' />}
              {isEdit ? 'Lưu thay đổi' : 'Thêm gói'}
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
