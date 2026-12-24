'use client'

import { SoundButton } from '@/components/shared/audio-player'
import { MicrophoneCheck } from '@/components/shared/sound-check'
import { Button } from '@/components/ui/button'
import { LEVEL_TEST_MINUTES } from '@/features/practice/mock-test.constants'
import type { MockTestResponseDto } from '@/features/practice/mock-test.type'
import { isLevelTest } from '@/features/practice/mock-test.util'
import { useVoiceSample } from '@/features/voice/hooks/use-voice-sample'
import { useAudioDevices } from '@/hooks/use-audio-devices'

interface RoomCheckProps {
  test: MockTestResponseDto
  onEnter: () => void
}

/** The speaker and the microphone, tried before the time starts. */
export function RoomCheck({ test, onEnter }: RoomCheckProps) {
  const getSample = useVoiceSample()
  const devices = useAudioDevices()

  return (
    <section className='bg-card mx-auto flex w-full max-w-140 flex-col gap-4.5 rounded-xl border px-5 py-5 sm:px-6'>
      <h1 className='text-2xl font-bold tracking-tight sm:text-3xl'>
        Thử loa và micro
      </h1>
      <p className='text-muted-foreground'>
        {isLevelTest(test.type) &&
          `Miễn phí, khoảng ${LEVEL_TEST_MINUTES} phút, gồm ${test.totalQuestions} câu. `}
        Giám khảo chỉ nói, câu hỏi không hiện chữ. Vào phòng thi mới bắt đầu
        tính giờ.
      </p>
      <div className='flex flex-wrap items-center justify-between gap-3 border-t pt-4.5'>
        <div>
          <h2 className='text-lg font-bold'>Loa</h2>
          <p className='text-muted-foreground text-[15px]'>
            Nghe rõ câu chào là được.
          </p>
        </div>
        <SoundButton
          label='Phát thử'
          showLabel
          resolveUrl={() => getSample(test.voiceId)}
        />
      </div>
      <div className='flex flex-col gap-3.5 border-t pt-4.5'>
        <h2 className='text-lg font-bold'>Micro</h2>
        <MicrophoneCheck devices={devices} />
      </div>
      <Button size='xl' onClick={onEnter}>
        Vào phòng thi
      </Button>
    </section>
  )
}
