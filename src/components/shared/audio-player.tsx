'use client'

import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import {
  useAudio,
  type AudioControls,
  type UseAudioOptions,
} from '@/hooks/use-audio'
import { cn } from 'cn'
import { Pause, Play, Volume2 } from 'lucide-react'

const AUTO_PLAY_DELAY_MS = 2000

const clock = (seconds: number) => {
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

interface AudioPlayerProps extends Omit<
  UseAudioOptions,
  'restarts' | 'autoPlayAfter'
> {
  /** What is played, read out with the button */
  label?: string
  loading?: boolean
  className?: string
}

/** A whole recording: play, move, time. */
export function AudioPlayer({
  label,
  loading,
  className,
  ...source
}: AudioPlayerProps) {
  return (
    <AudioBar
      audio={useAudio(source)}
      label={label}
      loading={loading}
      className={className}
    />
  )
}

interface AudioBarProps {
  audio: AudioControls
  label?: string
  loading?: boolean
  className?: string
}

/** The look of {@link AudioPlayer}, for a screen that also follows the time of the sound. */
export function AudioBar({
  audio: { isPlaying, isFetching, canPlay, time, duration, toggle, seek },
  label,
  loading,
  className,
}: AudioBarProps) {
  const isPending = loading || isFetching

  return (
    <div
      role='group'
      aria-label={label}
      className={cn(
        'bg-muted flex w-full items-center gap-3.5 rounded-xl py-2 pr-4 pl-2',
        className,
      )}
    >
      <Button
        type='button'
        onClick={() => void toggle()}
        disabled={isPending || !canPlay}
        aria-label={isPlaying ? 'Tạm dừng' : 'Nghe'}
        className='size-12 rounded-full'
      >
        {isPending ? (
          <Spinner className='size-5' />
        ) : isPlaying ? (
          <Pause className='size-5 fill-current' />
        ) : (
          <Play className='ml-0.5 size-5 fill-current' />
        )}
      </Button>
      <input
        type='range'
        min={0}
        max={duration}
        step={0.1}
        value={Math.min(time, duration)}
        onChange={(event) => seek(event.target.valueAsNumber)}
        disabled={duration === 0}
        aria-label='Vị trí trong bản thu'
        aria-valuetext={`${clock(time)} trên ${clock(duration)}`}
        className='accent-primary h-11 min-w-0 flex-1 cursor-pointer disabled:cursor-default'
      />
      <span className='shrink-0 text-sm tabular-nums'>
        {clock(time)} / {clock(duration)}
      </span>
    </div>
  )
}

interface SoundButtonProps extends Omit<
  UseAudioOptions,
  'restarts' | 'autoPlayAfter'
> {
  label: string
  /** Shows the label beside the icon instead of only reading it out */
  showLabel?: boolean
  autoPlay?: boolean
  loading?: boolean
  className?: string
}

/** A short sound: a word, a question, a sample of a voice. Each press plays it again. */
export function SoundButton({
  label,
  showLabel = false,
  autoPlay = false,
  loading,
  className,
  ...source
}: SoundButtonProps) {
  const { isPlaying, isFetching, canPlay, toggle } = useAudio({
    ...source,
    restarts: true,
    autoPlayAfter: autoPlay ? AUTO_PLAY_DELAY_MS : undefined,
  })
  const isPending = loading || isFetching

  return (
    <Button
      type='button'
      variant={showLabel ? 'outline' : 'ghost'}
      size={showLabel ? 'xl' : 'icon'}
      onClick={() => void toggle()}
      disabled={isPending || !canPlay}
      aria-label={isPlaying ? `Dừng: ${label}` : label}
      className={cn(!showLabel && 'text-primary-ink', className)}
    >
      {isPending ? (
        <Spinner />
      ) : (
        <Volume2 className={cn(isPlaying && 'motion-safe:animate-pulse')} />
      )}
      {showLabel && label}
    </Button>
  )
}
