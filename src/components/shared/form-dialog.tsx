'use client'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from 'cn'
import { Loader2 } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children: ReactNode
  className?: string
}

/** The one frame of the admin forms: a title, the fields, one wide button. */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
}: FormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'max-h-[90dvh] overflow-y-auto rounded-2xl p-5 sm:max-w-lg sm:p-6',
          className,
        )}
        {...(!description && { 'aria-describedby': undefined })}
      >
        <DialogHeader className='pr-8 text-left'>
          <DialogTitle className='text-xl leading-7 font-bold'>
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className='text-[15px]'>
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

/** A quiet line above the button of a form. */
export function FormNote({ children }: { children: ReactNode }) {
  return <p className='text-muted-foreground text-sm'>{children}</p>
}

interface FormSubmitProps extends ComponentProps<typeof Button> {
  isLoading?: boolean
}

export function FormSubmit({
  isLoading = false,
  disabled,
  children,
  ...props
}: FormSubmitProps) {
  return (
    <Button
      type='submit'
      size='touch'
      className='w-full'
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className='animate-spin' />}
      {children}
    </Button>
  )
}
