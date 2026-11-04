'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getInitials } from '@/utils'
import { useLocalParticipant } from '@livekit/components-react'
import { Send } from 'lucide-react'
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
  onSendMessage: (text: string) => void
}

export const RoomChatTab: React.FC<RoomChatTabProps> = ({
  messages,
  onSendMessage,
}) => {
  const [inputText, setInputText] = useState('')
  const { localParticipant } = useLocalParticipant()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim()) return

    onSendMessage(inputText.trim())
    setInputText('')
  }

  return (
    <div className='flex h-full min-h-0 flex-col justify-between'>
      <ScrollArea className='min-h-0 flex-1 pr-3'>
        <div className='space-y-3 py-2'>
          {messages.length === 0 ? (
            <div className='text-muted-foreground py-12 text-center text-xs'>
              Chưa có tin nhắn nào. Hãy gửi từ vựng hoặc chào hỏi mọi người nhé!
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === localParticipant?.identity

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <Avatar className='h-7 w-7 shrink-0'>
                    <AvatarImage src={msg.senderAvatar || ''} />
                    <AvatarFallback className='text-[10px]'>
                      {getInitials(msg.senderName || 'U')}
                    </AvatarFallback>
                  </Avatar>

                  <div
                    className={`max-w-[75%] rounded-2xl px-3 py-2 text-xs shadow-sm ${
                      isMe
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground'
                    }`}
                  >
                    {!isMe && (
                      <p className='mb-0.5 text-[10px] font-semibold opacity-75'>
                        {msg.senderName}
                      </p>
                    )}
                    <p className='leading-relaxed break-words'>{msg.text}</p>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <form
        onSubmit={handleSend}
        className='mt-2 flex items-center gap-2 px-1 pt-2.5 pb-1'
      >
        <Input
          placeholder='Nhập tin nhắn...'
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className='h-9 text-xs'
        />
        <Button
          type='submit'
          size='icon'
          className='h-9 w-9 shrink-0'
          disabled={!inputText.trim()}
        >
          <Send className='h-4 w-4' />
        </Button>
      </form>
    </div>
  )
}
