'use client'

import { Form, FormInput } from '@/components/form'
import { Credit } from '@/components/shared/credit'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { ErrorCodes } from '@/constants'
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
import { computePoints } from '@/features/billing/credit-package.util'
import { formatVnd } from '@/utils'
import { describeFailure } from '@/utils/failure-text.util'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch, type Control } from 'react-hook-form'
import { toast } from 'sonner'

const { AMOUNT_MIN, AMOUNT_MAX, AMOUNT_STEP, BONUS_PERCENT_MAX } =
  CREDIT_PACKAGE_LIMITS

const CREATE_VALUES: CreditPackageFormValues = {
  amount: 10000,
  bonusPercent: 0,
}

interface CreditPackageFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The package to edit; left out to create one */
  item?: AdminCreditPackage | null
}

export function CreditPackageFormDialog({
  open,
  onOpenChange,
  item,
}: CreditPackageFormDialogProps) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={item ? `Sửa gói ${formatVnd(item.amount)}` : 'Tạo gói'}
    >
      <CreditPackageForm item={item} onSaved={() => onOpenChange(false)} />
    </FormDialog>
  )
}

interface CreditPackageFormProps extends Pick<
  CreditPackageFormDialogProps,
  'item'
> {
  onSaved: () => void
}

function CreditPackageForm({ item, onSaved }: CreditPackageFormProps) {
  const createMutation = useCreateCreditPackageMutation()
  const updateMutation = useUpdateCreditPackageMutation()
  const form = useForm<CreditPackageFormValues>({
    resolver: zodResolver(creditPackageSchema),
    defaultValues: item
      ? { amount: item.amount, bonusPercent: item.bonusPercent }
      : CREATE_VALUES,
  })
  const { isDirty, isSubmitting } = form.formState

  const save = async (body: CreditPackageFormValues) => {
    if (item) {
      await updateMutation.mutateAsync({ id: item.id, body })
      toast.success(`Đã lưu gói ${formatVnd(body.amount)}`)
    } else {
      await createMutation.mutateAsync(body)
      toast.success('Đã tạo bản nháp. Kích hoạt gói để người học mua được.')
    }
    onSaved()
  }

  return (
    <Form
      form={form}
      onSubmit={save}
      size='touch'
      describeError={(error) =>
        describeFailure(error, 'Chưa lưu được gói. Bạn thử lại nhé.', {
          [ErrorCodes.DUPLICATE_ENTRY]: 'Đã có gói khác cùng giá này.',
        })
      }
    >
      <div className='grid items-start gap-4 sm:grid-cols-2'>
        <FormInput
          control={form.control}
          name='amount'
          label='Giá, đồng'
          type='number'
          step={AMOUNT_STEP}
          min={AMOUNT_MIN}
          max={AMOUNT_MAX}
        />
        <FormInput
          control={form.control}
          name='bonusPercent'
          label='Tặng thêm, %'
          type='number'
          step={1}
          min={0}
          max={BONUS_PERCENT_MAX}
        />
      </div>
      <PointsPreview control={form.control} />
      <FormNote>
        {item
          ? 'Chỉ áp dụng cho lần nạp sau. Giao dịch đã tạo giữ nguyên số credit.'
          : `Giá từ ${formatVnd(AMOUNT_MIN)} đến ${formatVnd(AMOUNT_MAX)}, chia hết cho ${AMOUNT_STEP}. Gói mới là bản nháp, kích hoạt thì người học mới mua được.`}
      </FormNote>
      <FormSubmit isLoading={isSubmitting} disabled={Boolean(item) && !isDirty}>
        {item ? 'Lưu thay đổi' : 'Tạo bản nháp'}
      </FormSubmit>
    </Form>
  )
}

function PointsPreview({
  control,
}: {
  control: Control<CreditPackageFormValues>
}) {
  const [amount, bonusPercent] = useWatch({
    control,
    name: ['amount', 'bonusPercent'],
  })

  return (
    <p className='bg-mint rounded-lg px-4 py-3'>
      Người học nhận{' '}
      <Credit
        amount={computePoints(Number(amount), Number(bonusPercent))}
        className='font-semibold'
      />
    </p>
  )
}
