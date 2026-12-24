'use client'

import { Form, FormPasswordInput } from '@/components/form'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { VoiceRoomItem } from '@/types'
import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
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
  const form = useForm<JoinPinFormValues>({
    resolver: zodResolver(joinPinSchema),
    defaultValues: {
      pinCode: '',
    },
  })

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

        <Form
          form={form}
          onSubmit={handleSubmit}
          className='space-y-4 bg-transparent pt-2'
        >
          <FormPasswordInput
            control={form.control}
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
        </Form>
      </DialogContent>
    </Dialog>
  )
}
