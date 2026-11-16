'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { VOICE_ROOM_CHAT_CONFIG } from '@/constants/voice-room.constant'
import { getInitials } from '@/utils'
import { useLocalParticipant } from '@livekit/components-react'
import { ArrowDown, Send } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'

export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  senderAvatar?: string | null
  text: string
  timestamp: number
}

interface RoomChatTabProps {
  messages: ChatMessage[]
  currentUserId?: string
  onSendMessage: (text: string) => void
}

const formatTime = (timestamp?: number) => {
  if (!timestamp) return ''
  try {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  } catch {
    return ''
  }
}

export const RoomChatTab: React.FC<RoomChatTabProps> = ({
  messages,
  currentUserId,
  onSendMessage,
}) => {
  const [inputText, setInputText] = useState('')
  const [showScrollBottom, setShowScrollBottom] = useState(false)
  const { localParticipant } = useLocalParticipant()
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const isNearBottomRef = useRef(true)

  const getViewport = () => {
    return scrollAreaRef.current?.querySelector<HTMLDivElement>(
      '[data-slot="scroll-area-viewport"]',
    )
  }

  const handleScroll = () => {
    const viewport = getViewport()
    if (!viewport) return
    const distanceToBottom =
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
    const isBottom = distanceToBottom < 100
    isNearBottomRef.current = isBottom
    if (isBottom) {
      setShowScrollBottom(false)
    }
  }

  useEffect(() => {
    const viewport = getViewport()
    if (!viewport) return
    viewport.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      viewport.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior })
    setShowScrollBottom(false)
    isNearBottomRef.current = true
  }

  useEffect(() => {
    if (messages.length === 0) return
    const lastMsg = messages[messages.length - 1]
    const myIdentity = localParticipant?.identity || currentUserId
    const isSentByMe = !!myIdentity && lastMsg.senderId === myIdentity

    if (isSentByMe || isNearBottomRef.current) {
      scrollToBottom('smooth')
    } else {
      setShowScrollBottom(true)
    }
  }, [messages, currentUserId, localParticipant?.identity])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing) return
      e.preventDefault()
      handleSend()
    }
  }

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const trimmed = inputText.trim()
    if (!trimmed) return

    onSendMessage(trimmed)
    setInputText('')
  }

  return (
    <div className='relative flex h-full min-h-0 flex-col justify-between'>
      <ScrollArea
        ref={scrollAreaRef}
        className='min-h-0 w-full flex-1 overflow-x-hidden pr-2'
      >
        <div className='w-full min-w-0 py-2'>
          {messages.length === 0 ? (
            <div className='text-muted-foreground py-14 text-center text-xs'>
              Chưa có tin nhắn nào. Hãy gửi từ vựng hoặc chào hỏi mọi người nhé!
            </div>
          ) : (
            messages.map((msg, index) => {
              if (msg.senderId === 'system') {
                return (
                  <div key={msg.id} className='my-2.5 px-3 text-center'>
                    <p className='text-muted-foreground text-xs leading-relaxed break-words whitespace-pre-wrap'>
                      {msg.text}
                    </p>
                  </div>
                )
              }

              const myIdentity = localParticipant?.identity || currentUserId
              const isMe = !!myIdentity && msg.senderId === myIdentity

              const prevMsg = index > 0 ? messages[index - 1] : null
              const isSameSenderAsPrev =
                prevMsg &&
                prevMsg.senderId !== 'system' &&
                prevMsg.senderId === msg.senderId &&
                msg.timestamp - prevMsg.timestamp <
                  VOICE_ROOM_CHAT_CONFIG.GROUPING_INTERVAL_MS

              if (isMe) {
                return (
                  <div
                    key={msg.id}
                    className={`flex w-full min-w-0 flex-col items-end ${isSameSenderAsPrev ? 'mt-1' : 'mt-2.5'}`}
                  >
                    {!isSameSenderAsPrev && (
                      <div className='text-muted-foreground mb-1 flex items-center px-1 text-[11px] opacity-75'>
                        <span>{formatTime(msg.timestamp)}</span>
                      </div>
                    )}
                    <div className='bg-primary text-primary-foreground max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm'>
                      <p className='leading-relaxed [overflow-wrap:anywhere] break-words [word-break:break-word] whitespace-pre-wrap'>
                        {msg.text}
                      </p>
                    </div>
                  </div>
                )
              }

              return (
                <div
                  key={msg.id}
                  className={`flex w-full min-w-0 items-start gap-2 ${isSameSenderAsPrev ? 'mt-1' : 'mt-2.5'}`}
                >
                  {!isSameSenderAsPrev ? (
                    <Avatar className='mt-0.5 h-7 w-7 shrink-0'>
                      <AvatarImage src={msg.senderAvatar || ''} />
                      <AvatarFallback className='text-[10px]'>
                        {getInitials(msg.senderName || 'U')}
                      </AvatarFallback>
                    </Avatar>
                  ) : (
                    <div className='w-7 shrink-0' />
                  )}

                  <div className='flex max-w-[80%] min-w-0 flex-1 flex-col items-start'>
                    {!isSameSenderAsPrev && (
                      <div className='text-muted-foreground mb-1 flex items-center gap-1.5 px-0.5 text-xs'>
                        <span className='text-foreground font-medium'>
                          {msg.senderName}
                        </span>
                        <span className='text-[11px] opacity-75'>
                          • {formatTime(msg.timestamp)}
                        </span>
                      </div>
                    )}
                    <div className='bg-muted text-foreground max-w-full rounded-2xl px-3 py-2 text-sm shadow-sm'>
                      <p className='leading-relaxed [overflow-wrap:anywhere] break-words [word-break:break-word] whitespace-pre-wrap'>
                        {msg.text}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {showScrollBottom && (
        <button
          type='button'
          onClick={() => scrollToBottom('smooth')}
          className='bg-primary text-primary-foreground hover:bg-primary/90 absolute bottom-16 left-1/2 flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium shadow-md transition-all'
        >
          <ArrowDown className='h-3 w-3' />
          <span>Tin nhắn mới</span>
        </button>
      )}

      <form
        onSubmit={handleSend}
        className='mt-2 flex flex-col gap-1 px-1 pt-2.5 pb-1'
      >
        <div className='flex items-end gap-2'>
          <Textarea
            placeholder='Nhập tin nhắn...'
            value={inputText}
            maxLength={VOICE_ROOM_CHAT_CONFIG.MAX_MESSAGE_LENGTH}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            className='max-h-24 min-h-[38px] resize-none py-2 text-sm leading-relaxed focus-visible:ring-1'
          />
          <Button
            type='submit'
            size='icon'
            className='mb-0.5 h-9 w-9 shrink-0'
            disabled={!inputText.trim()}
          >
            <Send className='h-4 w-4' />
          </Button>
        </div>
        {inputText.length >= 450 && (
          <div className='text-muted-foreground flex justify-end pr-1 text-[10px]'>
            <span
              className={
                inputText.length >= VOICE_ROOM_CHAT_CONFIG.MAX_MESSAGE_LENGTH
                  ? 'text-destructive font-medium'
                  : ''
              }
            >
              {inputText.length}/{VOICE_ROOM_CHAT_CONFIG.MAX_MESSAGE_LENGTH}
            </span>
          </div>
        )}
      </form>
    </div>
  )
}
