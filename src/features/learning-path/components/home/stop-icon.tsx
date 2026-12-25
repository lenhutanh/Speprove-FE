import {
  SESSION_KIND,
  STOP_STATE,
  type SessionKind,
  type StopState,
} from '@/features/learning-path/learning-path.constants'
import { Check, ClipboardCheck, Mic, RotateCcw } from 'lucide-react'

export default function StopIcon({
  state,
  number,
  kind,
}: {
  state: StopState
  number: number
  kind?: SessionKind
}) {
  if (state === STOP_STATE.DONE) {
    return <Check className='size-5.5' strokeWidth={3} aria-hidden />
  }
  if (kind === SESSION_KIND.REVIEW) {
    return <RotateCcw className='size-5' aria-hidden />
  }
  if (kind === SESSION_KIND.MINI_TEST) {
    return <ClipboardCheck className='size-5' aria-hidden />
  }
  if (state === STOP_STATE.NEXT) return <Mic className='size-6' aria-hidden />
  return number
}
