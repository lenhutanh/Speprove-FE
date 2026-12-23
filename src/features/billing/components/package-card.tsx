import { logo } from '@/assets'
import { Button } from '@/components/ui/button'
import { CreditPackage } from '@/features/billing/credit-package.type'
import { formatVnd } from '@/utils'
import { cn } from 'cn'
import Image from 'next/image'

interface PackageCardProps {
  pkg: CreditPackage
  selected: boolean
  onSelect: (pkg: CreditPackage) => void
}

export function PackageCard({ pkg, selected, onSelect }: PackageCardProps) {
  return (
    <Button
      type='button'
      variant='outline'
      aria-pressed={selected}
      onClick={() => onSelect(pkg)}
      className={cn(
        'h-auto w-full flex-col items-start gap-1.5 rounded-xl p-4 text-left',
        'hover:border-primary/50 hover:bg-primary/5',
        selected && 'border-primary bg-primary/5 ring-primary ring-1',
      )}
    >
      <span
        className={cn(
          'text-base font-semibold',
          selected ? 'text-primary' : 'text-foreground',
        )}
      >
        {formatVnd(pkg.amount)}
      </span>
      <span
        className={cn(
          'flex items-center gap-1.5 text-sm font-normal',
          selected ? 'text-primary/80' : 'text-muted-foreground',
        )}
      >
        <Image src={logo} alt='Points' width={14} height={14} />
        <span className='font-medium'>{pkg.points}</span>
        {pkg.bonusPercent > 0 && (
          <span className='text-primary text-xs font-semibold'>
            +{pkg.bonusPercent}%
          </span>
        )}
      </span>
    </Button>
  )
}
