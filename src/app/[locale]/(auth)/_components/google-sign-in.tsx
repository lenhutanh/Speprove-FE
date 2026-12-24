'use client'

import { googleIcon } from '@/assets'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { signInWithGoogle } from '@/utils/google-sign-in.util'
import Image from 'next/image'

/** Signs in, or creates the account when there is none yet. */
export function GoogleSignIn({ returnUrl }: { returnUrl: string | null }) {
  return (
    <>
      <div className='text-muted-foreground flex items-center gap-3 text-sm'>
        <Separator className='flex-1' />
        hoặc
        <Separator className='flex-1' />
      </div>
      <Button
        type='button'
        variant='outline'
        size='xl'
        className='w-full'
        onClick={() => signInWithGoogle(returnUrl)}
      >
        <Image src={googleIcon} alt='' width={20} height={20} />
        Tiếp tục với Google
      </Button>
    </>
  )
}
