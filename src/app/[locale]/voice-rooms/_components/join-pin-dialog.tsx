'use client'

import { BaseForm } from '@/components/form/base-form'
import PasswordField from '@/components/form/password-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { VoiceRoomItem } from '@/types'

import React from 'react'
import { z } from 'zod'

interface JoinPinDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  room: VoiceRoomItem | null
  onSubmitPin: (pinCode: string) => Promise<void> | void
  isPending?: boolean
}

const joinPinSchema = z.object({
  pinCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Mã PIN gồm đúng 6 chữ số'),
})

type JoinPinFormValues = z.infer<typeof joinPinSchema>

export const JoinPinDialog: React.FC<JoinPinDialogProps> = ({
  open,
  onOpenChange,
  room,
  onSubmitPin,
  isPending = false,
}) => {
  const defaultValues: JoinPinFormValues = {
    pinCode: '',
  }

  const handleSubmit = async (values: JoinPinFormValues) => {
    await onSubmitPin(values.pinCode)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[380px]'>
        <DialogHeader>
          <DialogTitle className=''>Nhập mã PIN phòng</DialogTitle>
          <DialogDescription>
            Phòng{' '}
            <span className='text-foreground font-semibold'>
              &quot;{room?.title}&quot;
            </span>{' '}
            yêu cầu mã PIN để tham gia.
          </DialogDescription>
        </DialogHeader>

        <BaseForm<JoinPinFormValues>
          schema={joinPinSchema}
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          className='space-y-4 bg-transparent pt-2'
        >
          {({ control }) => (
            <>
              <PasswordField
                control={control}
                name='pinCode'
                label='Mã PIN phòng'
                placeholder='VD: 123456'
                required
              />

              <div className='flex justify-end gap-2 pt-2'>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => onOpenChange(false)}
                  disabled={isPending}
                >
                  Hủy
                </Button>
                <Button type='submit' disabled={isPending}>
                  {isPending ? 'Đang vào...' : 'Vào phòng'}
                </Button>
              </div>
            </>
          )}
        </BaseForm>
      </DialogContent>
    </Dialog>
  )
}
