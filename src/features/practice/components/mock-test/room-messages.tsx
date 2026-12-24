import { ResultMessage } from '@/components/shared/result-message'
import { Spinner } from '@/components/ui/spinner'
import { WifiOff } from 'lucide-react'
import type { ReactNode } from 'react'

export function Waiting({ text }: { text: string }) {
  return (
    <div
      role='status'
      className='flex flex-col items-center gap-4 text-center text-lg font-semibold'
    >
      <Spinner aria-hidden className='text-primary-ink size-8' />
      {text}
    </div>
  )
}

interface ConnectionLostProps {
  description: string
  actions?: ReactNode
}

/** No button to try again: the page goes on by itself when the network is back. */
export function ConnectionLost({ description, actions }: ConnectionLostProps) {
  return (
    <ResultMessage
      icon={<WifiOff />}
      tone='warning'
      title='Mất kết nối giữa chừng'
      description={description}
      actions={actions}
    />
  )
}
