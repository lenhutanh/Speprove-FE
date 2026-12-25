'use client'

import { Button } from '@/components/ui/button'
import { cn } from 'cn'
import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'

interface SessionFrameProps {
  title: string
  summary: ReactNode
  /** Closed on phones, where this card stays over the road */
  children: ReactNode
  toggleLabel: string
  action: ReactNode
}

/** The card of the session that is shown: what it is, its content, and one thing to do. */
export default function SessionFrame({
  title,
  summary,
  children,
  toggleLabel,
  action,
}: SessionFrameProps) {
  const [isOpen, setIsOpen] = useState(false)
  const contentId = useId()

  return (
    <section className='bg-card flex flex-col gap-3.5 rounded-2xl border p-4 lg:rounded-xl lg:px-6 lg:py-5.5'>
      <div className='flex items-center justify-between gap-2'>
        <div className='lg:flex lg:flex-1 lg:items-baseline lg:justify-between'>
          <h2 className='text-lg font-bold lg:text-xl'>{title}</h2>
          <p className='text-muted-foreground text-sm'>{summary}</p>
        </div>
        <Button
          variant='ghost'
          size='touch'
          aria-expanded={isOpen}
          aria-controls={contentId}
          onClick={() => setIsOpen(!isOpen)}
          className='text-primary px-2 text-sm lg:hidden'
        >
          {isOpen ? 'Thu gọn' : toggleLabel}
          <ChevronDown className={cn(isOpen && 'rotate-180')} />
        </Button>
      </div>
      <div
        id={contentId}
        className={cn(
          'max-h-[45svh] overflow-y-auto lg:block lg:max-h-none',
          !isOpen && 'hidden',
        )}
      >
        {children}
      </div>
      {action}
    </section>
  )
}
