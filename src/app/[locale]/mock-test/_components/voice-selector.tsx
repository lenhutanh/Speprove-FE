import { AudioPlayer } from '@/components/shared/audio-player'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAccentLabel } from '@/features/voice/hooks/use-accent-label'
import { useVoiceSample } from '@/features/voice/hooks/use-voice-sample'
import { VoiceType } from '@/features/voice/voice.type'
import { useTranslations } from 'next-intl'

interface ExaminerSelectorProps {
  voices: VoiceType[]
  value: string
  onChange: (id: string) => void
}

export default function VoiceSelector({
  voices,
  value,
  onChange,
}: ExaminerSelectorProps) {
  const t = useTranslations('mock_test.components.voice_selector')
  const resolveSample = useVoiceSample()
  const getAccentLabel = useAccentLabel()
  const selected = voices.find((voice) => voice.id === value)

  return (
    <div className='flex items-center gap-2'>
      {/* The key drops the audio already fetched for another voice */}
      <AudioPlayer
        key={value}
        resolveUrl={selected ? () => resolveSample(selected.id) : undefined}
        variant='minimal'
        iconVariant='volume'
      />

      <Select value={value} onValueChange={(v) => onChange(v)}>
        <SelectTrigger className='w-full'>
          <SelectValue />
        </SelectTrigger>

        <SelectContent>
          <SelectGroup>
            <SelectItem value=' '>{t('random')}</SelectItem>

            {voices.map((voice) => (
              <SelectItem key={voice.id} value={voice.id}>
                {`${voice.name} (${getAccentLabel(voice.locale)})`}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
