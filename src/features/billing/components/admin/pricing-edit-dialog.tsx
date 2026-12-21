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
import { PRICING_LIMITS } from '@/features/billing/pricing.constants'
import { useUpdatePricingMutation } from '@/features/billing/pricing.query'
import {
  updatePricingSchema,
  type UpdatePricingFormValues,
} from '@/features/billing/pricing.schema'
import type { PricingRule } from '@/features/billing/pricing.type'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

interface PricingEditDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  rule: PricingRule | null
  title: string
}

export function PricingEditDialog({
  open,
  onOpenChange,
  rule,
  title,
}: PricingEditDialogProps) {
  const updateMutation = useUpdatePricingMutation()

  const form = useForm<UpdatePricingFormValues>({
    resolver: zodResolver(updatePricingSchema),
    values: { points: rule?.points ?? PRICING_LIMITS.POINTS_MIN },
  })

  const { isDirty } = form.formState
  const isSubmitting = updateMutation.isPending

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    if (!nextOpen) form.reset()
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: UpdatePricingFormValues) => {
    if (!rule) return
    await updateMutation.mutateAsync({
      id: rule.id,
      body: { points: values.points },
    })
    toast.success(`Đã cập nhật giá "${title}" thành ${values.points} credit`)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Chỉnh sửa giá</DialogTitle>
          <DialogDescription>
            {title}. Giá mới áp dụng cho các lượt trừ credit từ lúc lưu, lịch sử
            và hoàn credit giữ nguyên số đã trừ.
          </DialogDescription>
        </DialogHeader>

        <Form form={form} onSubmit={onSubmit} className='space-y-4'>
          <FormInput
            control={form.control}
            name='points'
            label='Số credit'
            type='number'
            step={1}
            min={PRICING_LIMITS.POINTS_MIN}
            max={PRICING_LIMITS.POINTS_MAX}
            description={`Số nguyên từ ${PRICING_LIMITS.POINTS_MIN} đến ${PRICING_LIMITS.POINTS_MAX}`}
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
            <Button type='submit' disabled={isSubmitting || !isDirty}>
              {isSubmitting && <Loader2 className='size-4 animate-spin' />}
              Lưu thay đổi
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
