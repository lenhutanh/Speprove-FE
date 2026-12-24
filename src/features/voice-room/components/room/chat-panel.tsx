import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from 'cn'
import { ArrowDown, SendHorizontal } from 'lucide-react'
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { VOICE_ROOM_CONFIG } from '../../voice-room.constants'
import type { ChatMessage } from '../../voice-room.type'
import { groupMessages, type ChatGroup } from '../../voice-room.util'
import { EmojiButton } from './emoji-button'

const NEAR_BOTTOM_PX = 100

interface ChatPanelProps {
  messages: ChatMessage[]
  userId: string
  onSend: (text: string) => void
}

export function ChatPanel({ messages, userId, onSend }: ChatPanelProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const isAtBottomRef = useRef(true)
  const [hasNewBelow, setHasNewBelow] = useState(false)

  const scrollToEnd = () => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
    setHasNewBelow(false)
  }

  const showLatest = useEffectEvent(() => {
    const isMine = messages.at(-1)?.senderId === userId
    if (isMine || isAtBottomRef.current) scrollToEnd()
    else setHasNewBelow(true)
  })

  useEffect(() => {
    if (messages.length > 0) showLatest()
  }, [messages.length])

  const onScroll = () => {
    const list = listRef.current
    if (!list) return
    isAtBottomRef.current =
      list.scrollHeight - list.scrollTop - list.clientHeight < NEAR_BOTTOM_PX
    if (isAtBottomRef.current) setHasNewBelow(false)
  }

  return (
    <div className='relative flex h-[60svh] flex-col gap-3 lg:h-full'>
      <div
        ref={listRef}
        onScroll={onScroll}
        role='log'
        aria-label='Tin nhắn'
        tabIndex={0}
        className='flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto'
      >
        {messages.length === 0 && (
          <p className='text-muted-foreground m-auto text-center'>
            Chưa có tin nhắn nào. Bạn chào mọi người một câu nhé.
          </p>
        )}
        {groupMessages(messages).map((group) =>
          group.isNotice ? (
            <p
              key={group.id}
              className='text-muted-foreground text-center text-sm wrap-anywhere whitespace-pre-wrap'
            >
              {group.messages[0].text}
            </p>
          ) : (
            <MessageGroup
              key={group.id}
              group={group}
              isMine={group.sender.senderId === userId}
            />
          ),
        )}
      </div>
      {hasNewBelow && (
        <Button
          size='sm'
          onClick={scrollToEnd}
          className='absolute bottom-17 left-1/2 -translate-x-1/2 rounded-full shadow-md'
        >
          <ArrowDown />
          Tin nhắn mới
        </Button>
      )}
      <MessageForm onSend={onSend} />
    </div>
  )
}

function MessageGroup({
  group: { sender, messages },
  isMine,
}: {
  group: ChatGroup
  isMine: boolean
}) {
  return (
    <div
      className={cn('flex items-start gap-2.5', isMine && 'flex-row-reverse')}
    >
      <UserAvatar
        name={sender.senderName}
        src={sender.senderAvatar}
        className='size-8.5'
      />
      <div
        className={cn(
          'flex max-w-[80%] min-w-0 flex-col items-start gap-1.5',
          isMine && 'items-end',
        )}
      >
        <p className='text-muted-foreground text-[13px] font-semibold'>
          {isMine ? 'Bạn' : sender.senderName}
        </p>
        {messages.map(({ id, text }) => (
          <p
            key={id}
            className={cn(
              'rounded-2xl px-3.5 py-2.5 text-[15px] wrap-anywhere whitespace-pre-wrap',
              isMine ? 'bg-mint-strong' : 'bg-muted',
            )}
          >
            {text}
          </p>
        ))}
      </div>
    </div>
  )
}

function MessageForm({ onSend }: Pick<ChatPanelProps, 'onSend'>) {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState('')

  const send = (event: FormEvent) => {
    event.preventDefault()
    const message = text.trim()
    if (!message) return
    onSend(message)
    setText('')
  }

  const sendOnEnter = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    // Enter also ends a word that is still being composed
    if (!event.nativeEvent.isComposing) send(event)
  }

  const insert = (emoji: string) => {
    const { selectionStart, selectionEnd } = inputRef.current ?? {
      selectionStart: text.length,
      selectionEnd: text.length,
    }
    const next =
      text.slice(0, selectionStart) + emoji + text.slice(selectionEnd)
    setText(next.slice(0, VOICE_ROOM_CONFIG.MAX_MESSAGE_LENGTH))
  }

  return (
    <form onSubmit={send} className='flex items-end gap-2'>
      <Textarea
        ref={inputRef}
        rows={1}
        value={text}
        maxLength={VOICE_ROOM_CONFIG.MAX_MESSAGE_LENGTH}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={sendOnEnter}
        placeholder='Nhắn cho cả phòng'
        aria-label='Tin nhắn'
        className='max-h-30 min-h-12 resize-none rounded-xl px-3.5 py-2.75 text-base md:text-base'
      />
      <EmojiButton onPick={insert} />
      <Button
        type='submit'
        aria-label='Gửi'
        disabled={!text.trim()}
        className='size-12 rounded-xl [&_svg]:size-5'
      >
        <SendHorizontal />
      </Button>
    </form>
  )
}
