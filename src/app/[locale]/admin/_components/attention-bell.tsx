'use client'

import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  useAttentionItems,
  type AttentionItem,
} from '@/features/analytics/hooks/use-attention-items'
import { Link } from '@/i18n/navigation'
import { Bell } from 'lucide-react'
import { useState } from 'react'

export function AttentionBell() {
  const [open, setOpen] = useState(false)
  const { items } = useAttentionItems()

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='ghost'
          size='icon-touch'
          className='text-muted-foreground relative'
          aria-label={
            items.length > 0
              ? `Việc cần xem, ${items.length} việc`
              : 'Việc cần xem, không có việc nào'
          }
        >
          <Bell />
          {items.length > 0 && (
            <span className='bg-destructive ring-card absolute top-2 right-2.5 size-2.25 rounded-full ring-2' />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align='start'
        collisionPadding={16}
        className='w-85 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl p-0'
      >
        <h2 className='px-4 py-3.5 text-base font-bold'>Việc cần xem</h2>
        {items.length === 0 ? (
          <p className='text-muted-foreground px-4 pb-4.5 text-[15px]'>
            Không có việc nào đang chờ bạn.
          </p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item.id} className='border-border border-t'>
                {item.href ? (
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className='hover:bg-accent block'
                  >
                    <AttentionText item={item} />
                  </Link>
                ) : (
                  <AttentionText item={item} />
                )}
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}

function AttentionText({ item }: { item: AttentionItem }) {
  return (
    <span className='block px-4 py-3'>
      <strong className='block text-[15px] font-semibold'>{item.title}</strong>
      <span className='text-muted-foreground block text-sm'>{item.note}</span>
    </span>
  )
}
