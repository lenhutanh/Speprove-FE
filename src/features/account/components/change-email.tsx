import {
  Form,
  FormCodeInput,
  FormInput,
  FormPasswordInput,
} from '@/components/form'
import { ResendCode } from '@/components/shared/resend-code'
import { Button } from '@/components/ui/button'
import { ErrorCodes, VERIFY_TARGET } from '@/constants'
import { useAuth } from '@/hooks'
import { useChangeEmailMutation, useVerifyChangeEmailMutation } from '@/queries'
import type {
  ChangeEmailType,
  UserResType,
  VerifyChangeEmailType,
} from '@/types'
import { describeFailure } from '@/utils/failure-text.util'
import { saveOtpCooldown } from '@/utils/otp-cooldown.util'
import { changeEmailSchema, verifyChangeEmailSchema } from '@/validations'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { isRecentSignInRequired, SignInAgain } from './sign-in-again'

interface ChangeEmailProps {
  user: UserResType
  onClose: () => void
}

/** The new address and the password, then the code sent to that address. */
export function ChangeEmail({ user, onClose }: ChangeEmailProps) {
  const [request, setRequest] = useState<ChangeEmailType>()

  return request ? (
    <CodeStep user={user} request={request} onClose={onClose} />
  ) : (
    <AddressStep user={user} onSent={setRequest} onClose={onClose} />
  )
}

interface AddressStepProps extends ChangeEmailProps {
  onSent: (request: ChangeEmailType) => void
}

function AddressStep({ user, onSent, onClose }: AddressStepProps) {
  const [mustSignIn, setMustSignIn] = useState(false)
  const changeEmail = useChangeEmailMutation()
  const form = useForm<ChangeEmailType>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: {
      email: '',
      currentPassword: user.hasPassword ? '' : undefined,
    },
  })

  const send = async (values: ChangeEmailType) => {
    try {
      const { data } = await changeEmail.mutateAsync(values)
      saveOtpCooldown(
        VERIFY_TARGET.CHANGE_EMAIL,
        values.email,
        data.cooldownSeconds,
      )
      onSent(values)
    } catch (error) {
      if (!isRecentSignInRequired(error)) throw error
      setMustSignIn(true)
    }
  }

  if (mustSignIn) return <SignInAgain action='đổi email' onClose={onClose} />

  return (
    <Form
      form={form}
      onSubmit={send}
      size='touch'
      className='max-w-105'
      describeError={(error) =>
        describeFailure(error, 'Chưa gửi được mã. Bạn thử lại nhé.', {
          [ErrorCodes.BAD_REQUEST]: 'Mật khẩu hiện tại chưa đúng.',
          [ErrorCodes.DUPLICATE_ENTRY]: 'Email này đã có tài khoản khác dùng.',
        })
      }
    >
      <h2 className='text-lg font-bold'>Đổi email</h2>
      <p className='text-muted-foreground text-[15px] wrap-anywhere'>
        Email đang dùng: {user.email}
      </p>
      <FormInput
        control={form.control}
        name='email'
        type='email'
        label='Email mới'
        autoComplete='email'
      />
      {user.hasPassword && (
        <FormPasswordInput
          control={form.control}
          name='currentPassword'
          label='Mật khẩu hiện tại'
          autoComplete='current-password'
        />
      )}
      <Actions
        label='Gửi mã'
        disabled={form.formState.isSubmitting}
        onCancel={onClose}
      />
    </Form>
  )
}

interface CodeStepProps extends ChangeEmailProps {
  request: ChangeEmailType
}

function CodeStep({ user, request, onClose }: CodeStepProps) {
  const { setUser } = useAuth()
  const changeEmail = useChangeEmailMutation()
  const verify = useVerifyChangeEmailMutation()
  const form = useForm<VerifyChangeEmailType>({
    resolver: zodResolver(verifyChangeEmailSchema),
    defaultValues: { otp: '' },
  })

  const confirm = async (values: VerifyChangeEmailType) => {
    await verify.mutateAsync(values)
    setUser({ ...user, email: request.email })
    toast.success('Đã đổi email')
    onClose()
  }

  return (
    <Form
      form={form}
      onSubmit={confirm}
      size='touch'
      className='max-w-105'
      describeError={(error) =>
        describeFailure(error, 'Chưa đổi được email. Bạn thử lại nhé.', {
          [ErrorCodes.OTP_INVALID]: 'Mã chưa đúng hoặc đã hết hạn.',
          [ErrorCodes.DUPLICATE_ENTRY]: 'Email này đã có tài khoản khác dùng.',
        })
      }
    >
      <h2 className='text-lg font-bold'>Nhập mã xác minh</h2>
      <p className='text-muted-foreground text-[15px] wrap-anywhere'>
        Mình vừa gửi mã 6 số tới {request.email}. Mã dùng được trong 3 phút.
      </p>
      <FormCodeInput control={form.control} name='otp' />
      <Actions
        label='Đổi email'
        disabled={form.formState.isSubmitting}
        onCancel={onClose}
      />
      <ResendCode
        target={VERIFY_TARGET.CHANGE_EMAIL}
        email={request.email}
        resend={() => changeEmail.mutateAsync(request)}
      />
    </Form>
  )
}

interface ActionsProps {
  label: string
  disabled: boolean
  onCancel: () => void
}

function Actions({ label, disabled, onCancel }: ActionsProps) {
  return (
    <div className='flex flex-wrap gap-3'>
      <Button type='submit' size='xl' disabled={disabled}>
        {label}
      </Button>
      <Button type='button' variant='outline' size='xl' onClick={onCancel}>
        Hủy
      </Button>
    </div>
  )
}
