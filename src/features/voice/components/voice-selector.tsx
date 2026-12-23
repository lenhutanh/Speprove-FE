import { SoundButton } from '@/components/shared/audio-player'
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

/** Radix does not take an empty value */
export const RANDOM_VOICE = 'random'

interface VoiceSelectorProps {
  voices: VoiceType[]
  value: string
  onChange: (id: string) => void
}

export default function VoiceSelector({
  voices,
  value,
  onChange,
}: VoiceSelectorProps) {
  const resolveSample = useVoiceSample()
  const getAccentLabel = useAccentLabel()
  const selected = voices.find((voice) => voice.id === value)

  return (
    <div className='flex items-center gap-2'>
      {/* The key drops the audio already fetched for another voice */}
      <SoundButton
        label='Nghe thử giọng'
        key={value}
        resolveUrl={selected ? () => resolveSample(selected.id) : undefined}
      />

      <Select value={value} onValueChange={(v) => onChange(v)}>
        <SelectTrigger
          aria-label='Giọng giám khảo'
          size='touch'
          className='w-full'
        >
          <SelectValue />
        </SelectTrigger>

        <SelectContent>
          <SelectGroup>
            <SelectItem value={RANDOM_VOICE}>Giọng ngẫu nhiên</SelectItem>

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
