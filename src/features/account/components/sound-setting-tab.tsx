import { SoundButton } from '@/components/shared/audio-player'
import {
  MicrophoneCheck,
  SpeakerSettings,
} from '@/components/shared/sound-check'
import { useVoiceSample } from '@/features/voice/hooks/use-voice-sample'
import { useAudioDevices } from '@/hooks/use-audio-devices'
import { useAppPreference } from '@/store'

export default function SoundSettingTab() {
  const devices = useAudioDevices()
  const getSample = useVoiceSample()
  const { voiceId } = useAppPreference()

  return (
    <div className='flex flex-col gap-5'>
      <h2 className='text-lg font-bold'>Micro</h2>
      <MicrophoneCheck devices={devices} />
      <section className='flex flex-col items-start gap-5 border-t pt-5 *:w-full'>
        <h2 className='text-lg font-bold'>Loa</h2>
        <SpeakerSettings devices={devices} />
        <SoundButton
          label='Phát thử'
          showLabel
          className='w-fit!'
          resolveUrl={voiceId ? () => getSample(voiceId) : undefined}
        />
      </section>
    </div>
  )
}
