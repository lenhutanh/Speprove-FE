import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { PAYMENT_METHOD } from '@/features/billing/payment.constants'
import { cn } from 'cn'
import { Banknote } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface PaymentMethodSelectorProps {
  selected: string
  onSelect: (provider: string) => void
}

export function PaymentMethodSelector({
  selected,
  onSelect,
}: PaymentMethodSelectorProps) {
  const t = useTranslations('payment.methods')

  const METHODS = [
    {
      id: PAYMENT_METHOD.BANK_TRANSFER,
      label: t('bank_transfer'),
      description: '',
      icon: <Banknote size={20} />,
    },
  ]

  return (
    <RadioGroup value={selected} onValueChange={onSelect}>
      {METHODS.map((method) => {
        const isSelected = selected === method.id
        return (
          <Label
            key={method.id}
            htmlFor={method.id}
            className={cn(
              'flex w-full cursor-pointer items-center gap-3 rounded-xl border p-4 transition-all duration-200',
              'hover:border-primary/50 hover:bg-primary/5',
              isSelected
                ? 'border-primary bg-primary/5 ring-primary ring-1'
                : 'border-border bg-card',
            )}
          >
            <div
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                isSelected
                  ? 'bg-primary/10 text-primary'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {method.icon}
            </div>
            <div className='min-w-0 flex-1'>
              <p
                className={cn(
                  'text-sm font-medium',
                  isSelected ? 'text-primary' : 'text-foreground',
                )}
              >
                {method.label}
              </p>
              {method.description && (
                <p className='text-muted-foreground mt-0.5 text-xs'>
                  {method.description}
                </p>
              )}
            </div>
            <RadioGroupItem value={method.id} id={method.id} />
          </Label>
        )
      })}
    </RadioGroup>
  )
}
