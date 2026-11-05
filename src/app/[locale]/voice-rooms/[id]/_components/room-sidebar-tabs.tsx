'use client'

import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { VOICE_ROOM_SIDEBAR_TABS } from '@/constants/voice-room.constant'
import { VoiceRoomItem } from '@/types'
import { MessageSquare, Users } from 'lucide-react'
import React from 'react'
import { MembersListTab } from './members-list-tab'
import { ChatMessage, RoomChatTab } from './room-chat-tab'

interface RoomSidebarTabsProps {
  activeTab: string
  unreadChatCount: number
  onTabChange: (tab: string) => void
  messages: ChatMessage[]
  currentUserId?: string
  onSendMessage: (text: string) => void
  room: VoiceRoomItem
  isHost: boolean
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
}) => {
  return (
    <Tabs
      value={activeTab}
      onValueChange={onTabChange}
      className='flex h-full flex-col overflow-hidden'
    >
      <TabsList className='grid w-full shrink-0 grid-cols-2'>
        <TabsTrigger
          value={VOICE_ROOM_SIDEBAR_TABS.CHAT}
          className='flex items-center gap-1.5 text-xs'
        >
          <MessageSquare className='h-3.5 w-3.5' />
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
          className='flex items-center gap-1 text-xs'
        >
          <Users className='h-3.5 w-3.5' />
          <span>Thành viên</span>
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
    </Tabs>
  )
}
