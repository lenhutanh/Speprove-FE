import { googleIcon } from '@/assets'
import { Button } from '@/components/ui/button'
import { ErrorCodes } from '@/constants'
import { usePathname } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import { signInWithGoogle } from '@/utils/google-sign-in.util'
import Image from 'next/image'

export const isRecentSignInRequired = (error: unknown) =>
  isApiError(error) && error.errorCode === ErrorCodes.RECENT_SIGN_IN_REQUIRED

interface SignInAgainProps {
  /** What the person wanted to do, "đổi email" */
  action: string
  onClose: () => void
}

/** An account without a password proves itself with a new Google sign-in. */
export function SignInAgain({ action, onClose }: SignInAgainProps) {
  const pathname = usePathname()

  return (
    <div className='flex max-w-105 flex-col items-start gap-4'>
      <h2 className='text-lg font-bold'>Đăng nhập lại để {action}</h2>
      <p className='text-muted-foreground text-[15px]'>
        Bạn đăng nhập bằng Google đã lâu. Đăng nhập lại để mình biết đúng là
        bạn, rồi quay lại đây {action}.
      </p>
      <div className='flex flex-wrap gap-3'>
        <Button
          size='xl'
          onClick={() =>
            signInWithGoogle(`${pathname}${window.location.search}`)
          }
        >
          <Image src={googleIcon} alt='' width={20} height={20} />
          Đăng nhập lại bằng Google
        </Button>
        <Button variant='outline' size='xl' onClick={onClose}>
          Hủy
        </Button>
      </div>
    </div>
  )
}
