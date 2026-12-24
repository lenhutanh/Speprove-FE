import { SoundButton } from '@/components/shared/audio-player'
import { ChoiceRow } from '@/components/shared/choice-row'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RadioGroup } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import { useVoiceSample } from '@/features/voice/hooks/use-voice-sample'
import {
  useSelectVoiceMutation,
  useVoiceListQuery,
} from '@/features/voice/voice.query'
import type { VoiceType } from '@/features/voice/voice.type'
import { useAuth } from '@/hooks'
import { useAppPreference } from '@/store'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

export default function VoiceSettingTab() {
  const { data, isPending, isError, refetch } = useVoiceListQuery()

  return (
    <div className='flex flex-col gap-5'>
      <div>
        <h2 className='text-lg font-bold'>Giọng đọc</h2>
        <p className='text-muted-foreground text-[15px]'>
          Giọng này đọc câu hỏi cho bạn khi luyện tập.
        </p>
      </div>
      {isPending ? (
        <Skeleton className='h-60 rounded-xl' />
      ) : isError ? (
        <ErrorState
          title='Chưa tải được giọng đọc'
          onRetry={() => void refetch()}
        />
      ) : data.data.length === 0 ? (
        <EmptyState size='sm' title='Chưa có giọng đọc nào' />
      ) : (
        <VoiceChoice voices={data.data} />
      )}
    </div>
  )
}

function VoiceChoice({ voices }: { voices: VoiceType[] }) {
  const t = useTranslations('voice')
  const getAccentLabel = useAccentLabel()
  const getSample = useVoiceSample()
  const { user, setUser } = useAuth()
  const { setVoiceId } = useAppPreference()
  const selectVoice = useSelectVoiceMutation()

  const wantedId =
    (selectVoice.isPending && selectVoice.variables.selectedVoiceId) ||
    user?.selectedVoiceId
  const isUnavailable =
    Boolean(wantedId) && !voices.some((voice) => voice.id === wantedId)
  const chosenId =
    isUnavailable || !wantedId
      ? voices.find((voice) => voice.isDefault)?.id
      : wantedId

  const choose = (selectedVoiceId: string) => {
    if (selectVoice.isPending) return
    selectVoice.mutate(
      { selectedVoiceId },
      {
        onSuccess: () => {
          setVoiceId(selectedVoiceId)
          if (user) setUser({ ...user, selectedVoiceId })
          toast.success('Đã đổi giọng đọc')
        },
        onError: () => toast.error('Chưa đổi được giọng đọc. Bạn thử lại nhé.'),
      },
    )
  }

  const accents = [...new Set(voices.map((voice) => voice.locale))]

  return (
    <>
      {isUnavailable && (
        <Alert variant='warning' role='status'>
          <AlertDescription className='text-[15px]'>
            Giọng bạn đã chọn không còn dùng được, mình đang dùng giọng mặc
            định.
          </AlertDescription>
        </Alert>
      )}
      {accents.map((accent) => (
        <section key={accent} className='flex flex-col gap-2.5'>
          <h3 className='text-muted-foreground text-[15px] font-semibold'>
            {getAccentLabel(accent)}
          </h3>
          <RadioGroup
            aria-label={getAccentLabel(accent)}
            value={chosenId ?? ''}
            onValueChange={choose}
            className='grid-cols-[repeat(auto-fill,minmax(min(100%,16.25rem),1fr))]'
          >
            {voices
              .filter((voice) => voice.locale === accent)
              .map(({ id, name, gender, isDefault }) => (
                <ChoiceRow
                  key={id}
                  value={id}
                  title={name}
                  description={`${t(`gender.${gender}`)}${isDefault ? ', mặc định' : ''}`}
                  aside={
                    <SoundButton
                      label={`Nghe thử giọng ${name}`}
                      resolveUrl={() => getSample(id)}
                      className='size-11'
                    />
                  }
                />
              ))}
          </RadioGroup>
        </section>
      ))}
    </>
  )
}
