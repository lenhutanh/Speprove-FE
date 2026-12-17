import { AudioPlayer } from '@/components/shared/audio-player'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import { useVoiceSample } from '@/features/voice/hooks/use-voice-sample'
import {
  useSelectVoiceMutation,
  useVoiceListQuery,
} from '@/features/voice/voice.query'
import { VoiceType } from '@/features/voice/voice.type'
import { useAuth } from '@/hooks'
import { useAppLoadingStore, useAppPreference } from '@/store'
import { cn } from 'cn'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

export default function VoiceSettingTab() {
  const t = useTranslations('voice')
  const selectVoiceMutation = useSelectVoiceMutation()
  const { data, isLoading, isError, refetch } = useVoiceListQuery()
  const { user, setUser } = useAuth()
  const { setVoiceId } = useAppPreference()
  const { withLoading } = useAppLoadingStore()
  const voices = useMemo(() => data?.data ?? [], [data?.data])
  const currentSelectedVoiceId = user?.selectedVoiceId || ''
  const [optimisticSelectedVoiceId, setOptimisticSelectedVoiceId] = useState('')

  const selectedVoiceId = optimisticSelectedVoiceId || currentSelectedVoiceId

  const isUnavailable =
    !!selectedVoiceId && !voices.some((voice) => voice.id === selectedVoiceId)
  const shownVoiceId = isUnavailable
    ? (voices.find((voice) => voice.isDefault)?.id ?? '')
    : selectedVoiceId

  const voicesByLocale = useMemo(() => {
    return voices.reduce<Record<string, VoiceType[]>>((acc, voice) => {
      const locale = voice.locale

      if (!acc[locale]) {
        acc[locale] = []
      }

      acc[locale].push(voice)

      return acc
    }, {})
  }, [voices])

  const handleSelectVoice = async (voiceId: string) => {
    if (
      !voiceId ||
      voiceId === selectedVoiceId ||
      selectVoiceMutation.isPending
    ) {
      return
    }

    const previousVoiceId = selectedVoiceId

    setOptimisticSelectedVoiceId(voiceId)

    try {
      const res = await withLoading(
        selectVoiceMutation.mutateAsync({ selectedVoiceId: voiceId }),
      )

      if (res.success) {
        toast.success(t('updated'))
        setVoiceId(voiceId)

        if (user) {
          setUser({ ...user, selectedVoiceId: voiceId })
        }

        return
      }

      toast.error(t('update_failed'))
      setOptimisticSelectedVoiceId(previousVoiceId)
    } catch {
      toast.error(t('update_failed'))
      setOptimisticSelectedVoiceId(previousVoiceId)
    }
  }

  if (isLoading) {
    return (
      <div className='mx-auto w-full max-w-md space-y-2'>
        <Skeleton className='h-14 w-full rounded-lg' />
        <Skeleton className='h-14 w-full rounded-lg' />
        <Skeleton className='h-14 w-full rounded-lg' />
      </div>
    )
  }

  if (isError) {
    return (
      <div className='bg-card border-border flex flex-col items-center rounded-xl border p-8 text-center'>
        <p className='text-destructive mb-3 text-sm font-medium'>
          {t('load_error')}
        </p>
        <Button onClick={() => refetch()} variant='outline' size='sm'>
          {t('retry')}
        </Button>
      </div>
    )
  }

  if (!voices.length) {
    return <div className='text-muted-foreground text-sm'>{t('empty')}</div>
  }

  return (
    <div className='mx-auto w-full max-w-md space-y-6'>
      {isUnavailable && (
        <p role='status' className='text-muted-foreground text-sm'>
          {t('unavailable')}
        </p>
      )}

      {Object.entries(voicesByLocale).map(([locale, localeVoices]) => (
        <VoiceGroup
          key={locale}
          locale={locale}
          voices={localeVoices}
          selectedVoiceId={shownVoiceId}
          disabled={selectVoiceMutation.isPending}
          onSelect={handleSelectVoice}
        />
      ))}
    </div>
  )
}

type VoiceGroupProps = {
  locale: string
  voices: VoiceType[]
  selectedVoiceId: string
  disabled?: boolean
  onSelect: (voiceId: string) => void
}

function VoiceGroup({
  locale,
  voices,
  selectedVoiceId,
  disabled,
  onSelect,
}: VoiceGroupProps) {
  const getAccentLabel = useAccentLabel()

  return (
    <section className='space-y-3'>
      <h3 className='text-muted-foreground text-sm font-medium'>
        {getAccentLabel(locale)}
      </h3>

      <RadioGroup
        value={selectedVoiceId}
        disabled={disabled}
        onValueChange={onSelect}
        className='space-y-2'
        aria-label={locale}
      >
        {voices.map((voice) => (
          <VoiceRow
            key={voice.id}
            voice={voice}
            checked={selectedVoiceId === voice.id}
            disabled={disabled}
            onSelect={() => onSelect(voice.id)}
          />
        ))}
      </RadioGroup>
    </section>
  )
}

type VoiceRowProps = {
  voice: VoiceType
  checked: boolean
  disabled?: boolean
  onSelect: () => void
}

function VoiceRow({ voice, checked, disabled, onSelect }: VoiceRowProps) {
  const t = useTranslations('voice')
  const resolveSample = useVoiceSample()

  return (
    <Field
      aria-disabled={disabled}
      orientation='horizontal'
      tabIndex={disabled ? -1 : 0}
      onClick={() => {
        if (!disabled) {
          onSelect()
        }
      }}
      onKeyDown={(event) => {
        if (disabled) {
          return
        }

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'flex min-h-14 w-full items-center gap-4 rounded-xl border px-4 py-2 transition-all duration-200',
        checked
          ? 'border-primary bg-primary/5 ring-primary ring-1'
          : 'border-border bg-card',
        disabled
          ? 'cursor-not-allowed opacity-70'
          : 'hover:border-primary/50 hover:bg-accent/50 cursor-pointer hover:shadow-sm',
      )}
    >
      <RadioGroupItem
        value={voice.id}
        onClick={(event) => event.stopPropagation()}
      />

      <p
        className={cn(
          'min-w-0 flex-1 truncate text-sm font-medium',
          checked ? 'text-primary' : 'text-foreground',
        )}
      >
        {voice.name}
      </p>

      <span className='text-muted-foreground shrink-0 text-xs'>
        {t(`gender.${voice.gender}`)}
      </span>

      <div
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <AudioPlayer
          resolveUrl={() => resolveSample(voice.id)}
          variant='minimal'
          iconVariant='volume'
        />
      </div>
    </Field>
  )
}
