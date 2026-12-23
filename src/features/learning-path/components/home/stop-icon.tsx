import {
  STOP_STATE,
  type StopState,
} from '@/features/learning-path/learning-path.constants'
import { Check, Mic } from 'lucide-react'

export default function StopIcon({
  state,
  number,
}: {
  state: StopState
  number: number
}) {
  if (state === STOP_STATE.DONE) {
    return <Check className='size-5.5' strokeWidth={3} aria-hidden />
  }
  if (state === STOP_STATE.NEXT) return <Mic className='size-6' aria-hidden />
  return number
}
