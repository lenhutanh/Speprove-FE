'use client'

import { Form, FormInput } from '@/components/form'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { PRICING_LIMITS } from '@/features/billing/pricing.constants'
import { useUpdatePricingMutation } from '@/features/billing/pricing.query'
import {
  updatePricingSchema,
  type UpdatePricingFormValues,
} from '@/features/billing/pricing.schema'
import type { PricingRule } from '@/features/billing/pricing.type'
import { nameRule } from '@/features/billing/pricing.util'
import { formatNumber } from '@/utils'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

interface PricingEditDialogProps {
  rule: PricingRule | null
  onClose: () => void
}

export function PricingEditDialog({ rule, onClose }: PricingEditDialogProps) {
  return (
    <FormDialog
      open={Boolean(rule)}
      onOpenChange={onClose}
      title={rule ? `Giá của lượt ${nameRule(rule)}` : ''}
    >
      {rule && <PricingForm rule={rule} onSaved={onClose} />}
    </FormDialog>
  )
}

interface PricingFormProps {
  rule: PricingRule
  onSaved: () => void
}

function PricingForm({ rule, onSaved }: PricingFormProps) {
  const mutation = useUpdatePricingMutation()
  const form = useForm<UpdatePricingFormValues>({
    resolver: zodResolver(updatePricingSchema),
    defaultValues: { points: rule.points },
  })
  const { isDirty, isSubmitting } = form.formState

  const save = async (body: UpdatePricingFormValues) => {
    await mutation.mutateAsync({ id: rule.id, body })
    toast.success(
      `${nameRule(rule)} giờ là ${formatNumber(body.points)} credit mỗi lượt`,
    )
    onSaved()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được giá. Bạn thử lại nhé.')
      }
    >
      <FormInput
        control={form.control}
        name='points'
        label='Số credit mỗi lượt'
        type='number'
        step={1}
        min={PRICING_LIMITS.POINTS_MIN}
        max={PRICING_LIMITS.POINTS_MAX}
      />
      <FormNote>
        Từ {PRICING_LIMITS.POINTS_MIN} đến{' '}
        {formatNumber(PRICING_LIMITS.POINTS_MAX)}. Giá mới áp dụng ngay cho lượt
        kế tiếp.
      </FormNote>
      <FormSubmit isLoading={isSubmitting} disabled={!isDirty}>
        Lưu giá
      </FormSubmit>
    </Form>
  )
}
