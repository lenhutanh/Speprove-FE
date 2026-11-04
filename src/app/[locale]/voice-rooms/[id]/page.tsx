'use client'

import { Container } from '@/components/layout'
import { useSocket } from '@/components/providers/socket-provider'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  HEADER_HEIGHT,
  VOICE_ROOM_SOCKET_EVENTS,
  VOICE_ROOM_STORAGE_KEYS,
} from '@/constants'
import { useNavigate } from '@/hooks'
import { usePathname } from '@/i18n/navigation'
import {
  useCloseVoiceRoomMutation,
  useGetVoiceRoomByIdQuery,
  useJoinVoiceRoomMutation,
  useLeaveVoiceRoomMutation,
} from '@/queries/voice-room.query'
import route from '@/routes'
import { useAppLoadingStore, useAuthStore } from '@/store'
import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react'
import { Lock, MessageSquare, Radio, Settings, Users } from 'lucide-react'
import { useParams, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { JoinPinDialog } from '../_components/join-pin-dialog'
import { HostSettingsDialog } from './_components/host-settings-dialog'
import { MembersListTab } from './_components/members-list-tab'
import { ChatMessage, RoomChatTab } from './_components/room-chat-tab'
import { SpeakerSeats } from './_components/speaker-seats'
import { VoiceRoomControlBar } from './_components/voice-room-control-bar'

export default function VoiceRoomDetailPage() {
  const params = useParams()
  const roomId = params?.id as string
  const searchParams = useSearchParams()
  const pinFromUrl = searchParams.get('pin')
  const navigate = useNavigate()
  const pathname = usePathname()
  const { user, isAuthenticated, loading: isAuthLoading } = useAuthStore()
  const { withLoading, startLoading, stopLoading } = useAppLoadingStore()
  const { socket } = useSocket()
  const isLeavingRef = useRef(false)
  const [isLiveKitConnected, setIsLiveKitConnected] = useState(false)

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      navigate(`${route.login}?returnUrl=${encodeURIComponent(pathname)}`)
    }
  }, [isAuthLoading, isAuthenticated, navigate, pathname])

  const [tokenInfo, setTokenInfo] = useState<{
    token: string
    serverUrl: string
  } | null>(() => {
    if (typeof window === 'undefined' || !roomId) return null
    try {
      const stored = sessionStorage.getItem(
        VOICE_ROOM_STORAGE_KEYS.token(roomId),
      )
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const [isPinDialogOpen, setIsPinDialogOpen] = useState(false)

  const { data: roomRes, isLoading: isRoomLoading } = useGetVoiceRoomByIdQuery(
    roomId,
    !!roomId,
  )
  const room = roomRes?.data

  const { mutateAsync: joinRoomMutation, isPending: isJoining } =
    useJoinVoiceRoomMutation()
  const { mutateAsync: leaveRoomMutation, isPending: isLeaving } =
    useLeaveVoiceRoomMutation()
  const { mutateAsync: closeRoomMutation, isPending: isClosing } =
    useCloseVoiceRoomMutation()

  useEffect(() => {
    if (!isRoomLoading && (!room || room.status === 'CLOSED')) {
      if (typeof window !== 'undefined' && roomId) {
        sessionStorage.removeItem(VOICE_ROOM_STORAGE_KEYS.token(roomId))
      }
    }
  }, [isRoomLoading, room, roomId])

  const doJoinFromDirectUrl = useCallback(
    async (pin?: string) => {
      try {
        const pinCodeToUse = pin || pinFromUrl || undefined
        const res = await withLoading(
          joinRoomMutation({
            id: roomId,
            payload: pinCodeToUse ? { pinCode: pinCodeToUse } : undefined,
          }),
        )

        if (res.data) {
          if (typeof window !== 'undefined') {
            sessionStorage.setItem(
              VOICE_ROOM_STORAGE_KEYS.token(roomId),
              JSON.stringify(res.data),
            )
          }
          setTokenInfo({
            token: res.data.token,
            serverUrl: res.data.serverUrl,
          })
          if (pinFromUrl && typeof window !== 'undefined') {
            window.history.replaceState({}, '', pathname)
          }
        }
        setIsPinDialogOpen(false)
      } catch (err: any) {
        toast.error(err?.message || 'Không thể tham gia phòng')
        navigate(route.voiceRooms)
      }
    },
    [joinRoomMutation, navigate, pathname, pinFromUrl, roomId, withLoading],
  )

  useEffect(() => {
    if (
      isRoomLoading ||
      tokenInfo ||
      !room ||
      room.status === 'CLOSED' ||
      !isAuthenticated
    ) {
      return
    }

    const timer = setTimeout(() => {
      if (pinFromUrl) {
        doJoinFromDirectUrl(pinFromUrl)
      } else if (room.isPrivate) {
        setIsPinDialogOpen(true)
      } else {
        doJoinFromDirectUrl()
      }
    }, 0)

    return () => clearTimeout(timer)
  }, [
    isRoomLoading,
    tokenInfo,
    room,
    isAuthenticated,
    pinFromUrl,
    doJoinFromDirectUrl,
  ])

  useEffect(() => {
    if (tokenInfo && !isLiveKitConnected) {
      startLoading()
      const timer = setTimeout(() => {
        stopLoading()
      }, 12000)
      return () => {
        clearTimeout(timer)
        stopLoading()
      }
    }
  }, [tokenInfo, isLiveKitConnected, startLoading, stopLoading])

  const [isMutedRoomAudio, setIsMutedRoomAudio] = useState(false)
  const [isHostSettingsOpen, setIsHostSettingsOpen] = useState(false)
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')

  const [messages, setMessages] = useState<ChatMessage[]>([])

  const isHost =
    room?.host?.id === user?.id || (user?.id && room?.host?.id === user.id)

  useEffect(() => {
    if (!socket || !roomId) return

    socket.emit(VOICE_ROOM_SOCKET_EVENTS.ROOM_JOIN, roomId)

    const handleRoomClosed = () => {
      toast.info('Chủ phòng đã kết thúc cuộc trò chuyện')
      sessionStorage.removeItem(VOICE_ROOM_STORAGE_KEYS.token(roomId))
      navigate(route.voiceRooms)
    }

    const handleNewMessage = (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg])
    }

    socket.on(VOICE_ROOM_SOCKET_EVENTS.ROOM_CLOSED, handleRoomClosed)
    socket.on(VOICE_ROOM_SOCKET_EVENTS.CHAT_MESSAGE, handleNewMessage)

    return () => {
      socket.emit(VOICE_ROOM_SOCKET_EVENTS.ROOM_LEAVE, roomId)
      socket.off(VOICE_ROOM_SOCKET_EVENTS.ROOM_CLOSED, handleRoomClosed)
      socket.off(VOICE_ROOM_SOCKET_EVENTS.CHAT_MESSAGE, handleNewMessage)
    }
  }, [socket, roomId, navigate])

  const handleLeaveRoom = async () => {
    if (isLeavingRef.current) return
    isLeavingRef.current = true
    try {
      await withLoading(leaveRoomMutation(roomId))
      sessionStorage.removeItem(VOICE_ROOM_STORAGE_KEYS.token(roomId))
      navigate(route.voiceRooms)
    } catch {
      sessionStorage.removeItem(VOICE_ROOM_STORAGE_KEYS.token(roomId))
      navigate(route.voiceRooms)
    }
  }

  const handleCloseRoom = async () => {
    if (isLeavingRef.current) return
    isLeavingRef.current = true
    try {
      await withLoading(closeRoomMutation(roomId))
      toast.success('Đã kết thúc phòng luyện nói')
      sessionStorage.removeItem(VOICE_ROOM_STORAGE_KEYS.token(roomId))
      navigate(route.voiceRooms)
    } catch (err: any) {
      isLeavingRef.current = false
      toast.error(err?.message || 'Không thể đóng phòng lúc này')
    }
  }

  const handlePhoneOffClick = () => {
    if (isHost) {
      setIsCloseConfirmOpen(true)
    } else {
      handleLeaveRoom()
    }
  }

  const handleSendMessage = (text: string) => {
    if (!socket || !user) return

    const newMsg: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      senderId: user.id,
      senderName: user.fullName || user.username || 'User',
      senderAvatar: user.avatarUrl || null,
      text,
      timestamp: Date.now(),
    }

    setMessages((prev) => [...prev, newMsg])
    socket.emit(VOICE_ROOM_SOCKET_EVENTS.CHAT_SEND, { roomId, message: newMsg })
  }

  if (isRoomLoading) {
    return (
      <div
        className='flex items-center justify-center'
        style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}
      >
        <div className='text-center'>
          <Radio className='text-primary mx-auto h-8 w-8 animate-pulse' />
          <p className='text-muted-foreground mt-2 text-sm'>
            Đang tải dữ liệu phòng luyện nói...
          </p>
        </div>
      </div>
    )
  }

  if (!room || room.status === 'CLOSED') {
    return (
      <div
        className='container mx-auto flex max-w-lg flex-col items-center justify-center text-center'
        style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}
      >
        <h2 className='text-xl font-bold'>Không tìm thấy phòng</h2>
        <p className='text-muted-foreground mt-2 text-sm'>
          Phòng luyện nói này không tồn tại hoặc đã kết thúc.
        </p>
        <Button onClick={() => navigate(route.voiceRooms)} className='mt-4'>
          Quay lại danh sách phòng
        </Button>
      </div>
    )
  }

  return (
    <div
      className='bg-background flex flex-col overflow-hidden'
      style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}
    >
      {tokenInfo ? (
        <LiveKitRoom
          token={tokenInfo.token}
          serverUrl={tokenInfo.serverUrl}
          connect={true}
          audio={true}
          video={false}
          onConnected={() => {
            setIsLiveKitConnected(true)
            stopLoading()
          }}
          onDisconnected={handleLeaveRoom}
          className='flex h-full flex-col overflow-hidden'
        >
          <RoomAudioRenderer muted={isMutedRoomAudio} />

          <Container
            className='py-0'
            contentClassName='flex h-12 items-center justify-between'
          >
            <div className='flex items-center gap-2'>
              <h1 className='text-foreground line-clamp-1 text-base font-bold sm:text-lg'>
                {room.title}
              </h1>
              {room.isPrivate && (
                <Lock className='h-3.5 w-3.5 shrink-0 text-amber-500' />
              )}
              <div className='text-muted-foreground hidden items-center gap-1.5 text-xs sm:flex'>
                <span>•</span>
                <Badge variant='outline' className='text-[10px]'>
                  {room.topicType?.replace('_', ' ')}
                </Badge>
                <Badge variant='outline' className='text-[10px]'>
                  {room.level}
                </Badge>
              </div>
            </div>

            <div className='flex items-center gap-2'>
              {isHost && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => setIsHostSettingsOpen(true)}
                  className='flex items-center gap-1.5 text-xs'
                >
                  <Settings className='h-3.5 w-3.5' />
                  <span className='hidden sm:inline'>Cài đặt</span>
                </Button>
              )}
            </div>
          </Container>

          <div className='flex flex-1 flex-col overflow-hidden'>
            <Container
              className='flex-1 overflow-hidden py-0'
              contentClassName='h-full'
            >
              <div className='grid h-full grid-cols-1 gap-2.5 overflow-hidden md:grid-cols-12'>
                <div className='border-border/60 bg-card/40 flex h-full flex-col overflow-y-auto rounded-2xl border p-3 sm:p-4 md:col-span-7 lg:col-span-8'>
                  <SpeakerSeats
                    room={room}
                    isMutedRoomAudio={isMutedRoomAudio}
                  />
                </div>

                <div className='border-border/60 bg-card/40 hidden h-full flex-col overflow-hidden rounded-2xl border p-3 md:col-span-5 md:flex lg:col-span-4'>
                  <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className='flex h-full flex-col overflow-hidden'
                  >
                    <TabsList className='grid w-full shrink-0 grid-cols-2'>
                      <TabsTrigger
                        value='chat'
                        className='flex items-center gap-1 text-xs'
                      >
                        <MessageSquare className='h-3.5 w-3.5' />
                        <span>Trò chuyện</span>
                      </TabsTrigger>
                      <TabsTrigger
                        value='members'
                        className='flex items-center gap-1 text-xs'
                      >
                        <Users className='h-3.5 w-3.5' />
                        <span>Thành viên</span>
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent
                      value='chat'
                      className='mt-2 min-h-0 flex-1 overflow-hidden data-[state=active]:flex data-[state=active]:flex-col'
                    >
                      <RoomChatTab
                        messages={messages}
                        onSendMessage={handleSendMessage}
                      />
                    </TabsContent>

                    <TabsContent
                      value='members'
                      className='mt-2 min-h-0 flex-1 overflow-hidden data-[state=active]:flex data-[state=active]:flex-col'
                    >
                      <MembersListTab room={room} isHost={!!isHost} />
                    </TabsContent>
                  </Tabs>
                </div>
              </div>
            </Container>

            <div className='shrink-0 py-2 backdrop-blur-md sm:py-2.5'>
              <Container
                className='py-0'
                contentClassName='flex items-center justify-center gap-3'
              >
                <div className='block md:hidden'>
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button
                        variant='outline'
                        size='sm'
                        className='gap-1.5 text-xs'
                      >
                        <MessageSquare className='h-3.5 w-3.5' />
                        <span>Trò chuyện</span>
                      </Button>
                    </SheetTrigger>
                    <SheetContent
                      side='bottom'
                      className='h-[80vh] rounded-t-2xl p-4'
                    >
                      <Tabs
                        value={activeTab}
                        onValueChange={setActiveTab}
                        className='flex h-full flex-col overflow-hidden'
                      >
                        <TabsList className='grid w-full shrink-0 grid-cols-2'>
                          <TabsTrigger value='chat' className='text-xs'>
                            Trò chuyện
                          </TabsTrigger>
                          <TabsTrigger value='members' className='text-xs'>
                            Thành viên
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent
                          value='chat'
                          className='mt-3 min-h-0 flex-1 overflow-hidden data-[state=active]:flex data-[state=active]:flex-col'
                        >
                          <RoomChatTab
                            messages={messages}
                            onSendMessage={handleSendMessage}
                          />
                        </TabsContent>
                        <TabsContent
                          value='members'
                          className='mt-3 min-h-0 flex-1 overflow-hidden data-[state=active]:flex data-[state=active]:flex-col'
                        >
                          <MembersListTab room={room} isHost={!!isHost} />
                        </TabsContent>
                      </Tabs>
                    </SheetContent>
                  </Sheet>
                </div>

                <VoiceRoomControlBar
                  isMutedRoomAudio={isMutedRoomAudio}
                  onToggleRoomAudio={() => setIsMutedRoomAudio((prev) => !prev)}
                  onLeaveRoom={handlePhoneOffClick}
                  isLeaving={isLeaving}
                />
              </Container>
            </div>
          </div>

          {room && (
            <HostSettingsDialog
              open={isHostSettingsOpen}
              onOpenChange={setIsHostSettingsOpen}
              room={room}
              currentParticipantCount={room.currentParticipants || 1}
            />
          )}

          <Dialog
            open={isCloseConfirmOpen}
            onOpenChange={setIsCloseConfirmOpen}
          >
            <DialogContent className='sm:max-w-95'>
              <DialogHeader>
                <DialogTitle>Rời khỏi phòng</DialogTitle>
                <DialogDescription>
                  Bạn là chủ phòng. Bạn có thể tạm thời rời phòng hoặc kết thúc
                  phòng cho tất cả thành viên.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant='destructive'
                  onClick={handleCloseRoom}
                  disabled={isClosing || isLeaving}
                >
                  {isClosing ? 'Đang kết thúc...' : 'Kết thúc phòng'}
                </Button>
                <Button
                  variant='secondary'
                  onClick={() => {
                    setIsCloseConfirmOpen(false)
                    handleLeaveRoom()
                  }}
                  disabled={isClosing || isLeaving}
                >
                  {isLeaving ? 'Đang rời...' : 'Rời phòng'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </LiveKitRoom>
      ) : (
        <div
          className='flex flex-col items-center justify-center text-center'
          style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}
        >
          <p className='text-muted-foreground text-sm'>
            Đang khởi tạo kết nối âm thanh phòng...
          </p>
          <Button
            variant='outline'
            onClick={() => navigate(route.voiceRooms)}
            className='mt-4'
          >
            Quay lại sảnh chờ
          </Button>
        </div>
      )}

      {room && (
        <JoinPinDialog
          open={isPinDialogOpen}
          onOpenChange={(open) => {
            if (!open) {
              navigate(route.voiceRooms)
            }
            setIsPinDialogOpen(open)
          }}
          room={room}
          onSubmitPin={doJoinFromDirectUrl}
          isPending={isJoining}
        />
      )}
    </div>
  )
}
