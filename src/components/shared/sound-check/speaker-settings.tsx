'use client'

import type { AudioDevices } from '@/hooks/use-audio-devices'
import { useAppPreference } from '@/store'
import { DeviceSelect } from './device-select'

const canChooseSpeaker = () =>
  typeof HTMLMediaElement !== 'undefined' &&
  'setSinkId' in HTMLMediaElement.prototype

/** The speaker and the volume of every sound of the site. Phones have their own buttons for it. */
export function SpeakerSettings({ devices }: { devices: AudioDevices }) {
  const { speakerId, setSpeakerId, volume, setVolume } = useAppPreference()
  const percent = Math.round(volume * 100)

  return (
    <>
      <div className='flex flex-col gap-5 max-md:hidden'>
        {canChooseSpeaker() && (
          <DeviceSelect
            label='Thiết bị phát'
            defaultName='Loa mặc định'
            devices={devices.speakers}
            value={speakerId}
            onChange={setSpeakerId}
          />
        )}
        <label className='flex flex-col gap-2 text-[15px] font-semibold'>
          <span className='flex justify-between'>
            Âm lượng
            <span className='text-muted-foreground tabular-nums'>
              {percent}%
            </span>
          </span>
          <input
            type='range'
            min={0}
            max={100}
            value={percent}
            onChange={(event) => setVolume(event.target.valueAsNumber / 100)}
            aria-label='Âm lượng'
            aria-valuetext={`${percent}%`}
            className='accent-primary h-11 w-full cursor-pointer'
          />
        </label>
      </div>
      <p className='text-muted-foreground text-[15px] md:hidden'>
        Âm lượng chỉnh bằng nút của điện thoại.
      </p>
    </>
  )
}
