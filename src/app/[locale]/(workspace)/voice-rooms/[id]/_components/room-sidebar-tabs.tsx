'use client'

import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { VOICE_ROOM_SIDEBAR_TABS } from '@/constants/voice-room.constant'
import { PinnedQuestion, VoiceRoomItem } from '@/types'
import { BookOpen, MessageSquare, Users } from 'lucide-react'
import React from 'react'
import { MembersListTab } from './members-list-tab'
import { ChatMessage, RoomChatTab } from './room-chat-tab'
import { RoomQuestionTab } from './room-question-tab'

interface RoomSidebarTabsProps {
  activeTab: string
  unreadChatCount: number
  onTabChange: (tab: string) => void
  messages: ChatMessage[]
  currentUserId?: string
  onSendMessage: (text: string) => void
  room: VoiceRoomItem
  isHost: boolean
  pinnedQuestion: PinnedQuestion | null
  onLocalPinAction?: () => void
}

export const RoomSidebarTabs: React.FC<RoomSidebarTabsProps> = ({
  activeTab,
  unreadChatCount,
  onTabChange,
  messages,
  currentUserId,
  onSendMessage,
  room,
  isHost,
  pinnedQuestion,
  onLocalPinAction,
}) => {
  return (
    <Tabs
      value={activeTab}
      onValueChange={onTabChange}
      className='flex h-full flex-col overflow-hidden'
    >
      <TabsList className='grid h-9 w-full shrink-0 grid-cols-3'>
        <TabsTrigger
          value={VOICE_ROOM_SIDEBAR_TABS.CHAT}
          className='flex items-center justify-center gap-1.5 text-xs font-medium transition-all sm:text-sm'
        >
          <MessageSquare className='h-3.5 w-3.5 shrink-0' />
          <span>Trò chuyện</span>
          {unreadChatCount > 0 && (
            <Badge
              variant='destructive'
              className='h-4 min-w-4 px-1 text-[10px] leading-none'
            >
              {unreadChatCount > 99 ? '99+' : unreadChatCount}
            </Badge>
          )}
        </TabsTrigger>
        <TabsTrigger
          value={VOICE_ROOM_SIDEBAR_TABS.MEMBERS}
          className='flex items-center justify-center gap-1.5 text-xs font-medium transition-all sm:text-sm'
        >
          <Users className='h-3.5 w-3.5 shrink-0' />
          <span>Thành viên</span>
        </TabsTrigger>
        <TabsTrigger
          value={VOICE_ROOM_SIDEBAR_TABS.QUESTIONS}
          className='flex items-center justify-center gap-1.5 text-xs font-medium transition-all sm:text-sm'
        >
          <BookOpen className='h-3.5 w-3.5 shrink-0' />
          <span>Câu hỏi</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent
        value={VOICE_ROOM_SIDEBAR_TABS.CHAT}
        className='mt-2 min-h-0 flex-1 overflow-hidden data-[state=active]:flex data-[state=active]:flex-col'
      >
        <RoomChatTab
          messages={messages}
          currentUserId={currentUserId}
          onSendMessage={onSendMessage}
        />
      </TabsContent>

      <TabsContent
        value={VOICE_ROOM_SIDEBAR_TABS.MEMBERS}
        className='mt-2 min-h-0 flex-1 overflow-hidden data-[state=active]:flex data-[state=active]:flex-col'
      >
        <MembersListTab room={room} isHost={isHost} />
      </TabsContent>

      <TabsContent
        value={VOICE_ROOM_SIDEBAR_TABS.QUESTIONS}
        className='mt-2 min-h-0 flex-1 overflow-hidden data-[state=active]:flex data-[state=active]:flex-col'
      >
        <RoomQuestionTab
          room={room}
          isHost={isHost}
          pinnedQuestion={pinnedQuestion}
          onLocalPinAction={onLocalPinAction}
        />
      </TabsContent>
    </Tabs>
  )
}
