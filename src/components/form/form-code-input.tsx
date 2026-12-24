'use client'

import { Field, FieldError } from '@/components/ui/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { OTP_LENGTH } from '@/constants'
import { REGEXP_ONLY_DIGITS } from 'input-otp'
import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
} from 'react-hook-form'

interface FormCodeInputProps<T extends FieldValues> {
  control: Control<T>
  name: Path<T>
}

/** The code of an email, one box for each digit. */
export function FormCodeInput<T extends FieldValues>({
  control,
  name,
}: FormCodeInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={Boolean(fieldState.error)}>
          <InputOTP
            {...field}
            maxLength={OTP_LENGTH}
            pattern={REGEXP_ONLY_DIGITS}
            autoComplete='one-time-code'
            aria-label={`Mã ${OTP_LENGTH} chữ số`}
            aria-invalid={Boolean(fieldState.error)}
          >
            <InputOTPGroup className='grid w-full auto-cols-fr grid-flow-col gap-2'>
              {Array.from({ length: OTP_LENGTH }, (_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  aria-invalid={Boolean(fieldState.error)}
                  className='bg-card h-14 w-full rounded-xl border text-[22px] font-bold first:rounded-l-xl last:rounded-r-xl'
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
          {fieldState.error?.message && (
            <FieldError>{fieldState.error.message}</FieldError>
          )}
        </Field>
      )}
    />
  )
}
