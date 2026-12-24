import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { Smile } from 'lucide-react'
import dynamic from 'next/dynamic'

const EmojiPicker = dynamic(() => import('./emoji-picker'), {
  ssr: false,
  loading: () => <Skeleton className='h-80 rounded-xl' />,
})

/** Hidden on phones, whose keyboard has its own emoji. */
export function EmojiButton({ onPick }: { onPick: (emoji: string) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type='button'
          variant='ghost'
          aria-label='Chọn emoji'
          className='text-muted-foreground size-12 rounded-xl max-md:hidden [&_svg]:size-6'
        >
          <Smile />
        </Button>
      </PopoverTrigger>
      <PopoverContent align='end' sideOffset={8} className='rounded-2xl p-2'>
        <EmojiPicker onPick={onPick} />
      </PopoverContent>
    </Popover>
  )
}
