'use client'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useFormState } from 'react-hook-form'

export function SubmitButton({ children }: { children: string }) {
  const { isSubmitting } = useFormState()

  return (
    <Button type='submit' size='xl' className='w-full' disabled={isSubmitting}>
      {isSubmitting && <Spinner aria-hidden />}
      {children}
    </Button>
  )
}
