'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { ReactNode } from 'react'

export interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description: ReactNode
  confirmLabel: string
  cancelLabel?: string
  variant?: 'default' | 'destructive'
  isLoading?: boolean
  onConfirm: () => void
  onCancel?: () => void
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  variant = 'default',
  cancelLabel = variant === 'destructive' ? 'Giữ lại' : 'Để sau',
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='rounded-2xl data-[size=default]:sm:max-w-md'>
        <AlertDialogHeader className='place-items-start text-left'>
          <AlertDialogTitle className='text-xl leading-7 font-bold'>
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className='text-[15px]'>
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className='grid grid-cols-2 gap-2.5'>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            variant={variant}
            size='touch'
          >
            {confirmLabel}
          </AlertDialogAction>
          <AlertDialogCancel
            disabled={isLoading}
            onClick={onCancel}
            size='touch'
          >
            {cancelLabel}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
