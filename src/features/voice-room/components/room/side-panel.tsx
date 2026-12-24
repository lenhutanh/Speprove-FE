import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useState } from 'react'
import type { RoomChat } from '../../hooks/use-room-chat'
import { SYSTEM_SENDER_ID } from '../../voice-room.constants'
import type { PinQuestion } from '../../voice-room.query'
import type { VoiceRoom } from '../../voice-room.type'
import { ChatPanel } from './chat-panel'
import { PeoplePanel } from './people-panel'
import { QuestionPanel } from './question-panel'

const QUESTION = 'question'
const CHAT = 'chat'
const PEOPLE = 'people'

interface SidePanelProps {
  room: VoiceRoom
  canPin: boolean
  pin: PinQuestion
  userId: string
  chat: RoomChat
}

export function SidePanel({
  room,
  canPin,
  pin,
  userId,
  chat: { messages, send },
}: SidePanelProps) {
  const [tab, setTab] = useState(QUESTION)
  const [seenCount, setSeenCount] = useState(0)
  const unreadCount =
    tab === CHAT
      ? 0
      : messages
          .slice(seenCount)
          .filter(({ senderId }) => senderId !== SYSTEM_SENDER_ID).length

  const changeTab = (next: string) => {
    if (tab === CHAT) setSeenCount(messages.length)
    setTab(next)
  }

  return (
    <section
      aria-label='Câu hỏi và trò chuyện'
      className='bg-card rounded-xl border p-4 sm:p-6 lg:min-h-0'
    >
      <Tabs value={tab} onValueChange={changeTab} className='h-full gap-4'>
        <TabsList variant='segmented'>
          <TabsTrigger value={QUESTION}>Câu hỏi</TabsTrigger>
          <TabsTrigger value={CHAT}>
            Trò chuyện
            {unreadCount > 0 && (
              <Badge className='min-w-5 px-1.5'>
                {unreadCount}
                <span className='sr-only'> tin chưa đọc</span>
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value={PEOPLE}>Thành viên</TabsTrigger>
        </TabsList>
        <TabsContent value={QUESTION} className='lg:overflow-y-auto'>
          <QuestionPanel
            question={room.pinnedQuestion}
            canPin={canPin}
            pin={pin}
          />
        </TabsContent>
        <TabsContent value={CHAT} className='min-h-0'>
          <ChatPanel messages={messages} userId={userId} onSend={send} />
        </TabsContent>
        <TabsContent value={PEOPLE} className='lg:overflow-y-auto'>
          <PeoplePanel hostId={room.host.id} />
        </TabsContent>
      </Tabs>
    </section>
  )
}
