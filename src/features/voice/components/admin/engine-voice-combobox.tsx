'use client'

import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import type { EngineVoiceType } from '@/features/voice/voice.type'
import { groupEngineVoices } from '@/features/voice/voice.util'
import { Check, ChevronsUpDown } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
} from 'react-hook-form'

interface EngineVoiceComboboxProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>
  name: Path<TFieldValues>
  voices: EngineVoiceType[]
  isLoading: boolean
  isError: boolean
  onSelect: (voice: EngineVoiceType) => void
}

export function EngineVoiceCombobox<TFieldValues extends FieldValues>({
  control,
  name,
  voices,
  isLoading,
  isError,
  onSelect,
}: EngineVoiceComboboxProps<TFieldValues>) {
  const t = useTranslations('voice')
  const getAccentLabel = useAccentLabel()
  const [open, setOpen] = useState(false)

  const groups = groupEngineVoices(voices)

  const renderStatus = () => {
    if (isLoading) return <Skeleton className='h-12.5 w-full rounded-xl' />
    if (isError) {
      return (
        <p className='text-destructive text-sm'>
          Chưa tải được danh sách giọng. Đóng rồi mở lại giúp mình nhé.
        </p>
      )
    }
    if (voices.length === 0) {
      return (
        <p className='text-muted-foreground text-sm'>
          Mọi giọng có thể dùng đều đã ở trong danh sách.
        </p>
      )
    }
    return null
  }

  const status = renderStatus()

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selected = voices.find((voice) => voice.voiceCode === field.value)

        return (
          <Field data-invalid={Boolean(fieldState.error)}>
            <FieldLabel htmlFor={name}>Chọn giọng</FieldLabel>

            {status ?? (
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id={name}
                    type='button'
                    variant='outline'
                    role='combobox'
                    aria-expanded={open}
                    aria-invalid={Boolean(fieldState.error)}
                    className='h-12.5 w-full justify-between rounded-xl px-3.5 text-base font-normal'
                  >
                    <span className='truncate'>
                      {selected
                        ? `${selected.name}, ${t(`gender.${selected.gender}`).toLowerCase()}, ${getAccentLabel(selected.locale)}`
                        : 'Bấm để chọn'}
                    </span>
                    <ChevronsUpDown className='size-4 opacity-50' />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className='w-(--radix-popover-trigger-width) p-0'
                  align='start'
                >
                  <Command>
                    <CommandInput placeholder='Tìm theo tên hoặc giọng vùng' />
                    <CommandList>
                      <CommandEmpty>Không tìm thấy giọng phù hợp.</CommandEmpty>
                      {groups.map((group) => (
                        <CommandGroup
                          key={group.locale}
                          heading={getAccentLabel(group.locale)}
                        >
                          {group.voices.map((voice) => (
                            <CommandItem
                              key={voice.voiceCode}
                              value={`${voice.name} ${voice.voiceCode} ${getAccentLabel(voice.locale)}`}
                              onSelect={() => {
                                onSelect(voice)
                                setOpen(false)
                              }}
                            >
                              <Check
                                className={
                                  voice.voiceCode === field.value
                                    ? 'size-4 opacity-100'
                                    : 'size-4 opacity-0'
                                }
                              />
                              <span className='flex-1 truncate'>
                                {voice.name}
                              </span>
                              <span className='text-muted-foreground text-xs'>
                                {t(`gender.${voice.gender}`)}
                              </span>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      ))}
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            )}

            {fieldState.error?.message && (
              <FieldError>{String(fieldState.error.message)}</FieldError>
            )}
          </Field>
        )
      }}
    />
  )
}
