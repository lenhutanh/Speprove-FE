'use client'

import { AppPagination } from '@/components/pagination'
import { useSocket } from '@/components/providers/socket-provider'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import SearchInput from '@/components/ui/search-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  VOICE_ROOM_LEVEL_FILTER_OPTIONS,
  VOICE_ROOM_SOCKET_EVENTS,
  VOICE_ROOM_STORAGE_KEYS,
  VOICE_ROOM_TOPIC_FILTER_OPTIONS,
} from '@/constants'
import { useNavigate, useQueryParams, useValidatedSearchParams } from '@/hooks'
import { usePathname } from '@/i18n/navigation'
import {
  useGetVoiceRoomsQuery,
  useJoinVoiceRoomMutation,
  VOICE_ROOM_QUERY_KEYS,
} from '@/queries/voice-room.query'
import route from '@/routes'
import { useAppLoadingStore, useAuthStore } from '@/store'
import { VoiceRoomItem } from '@/types'
import { voiceRoomListQuerySchema } from '@/validations'
import { useQueryClient } from '@tanstack/react-query'
import { Plus, RefreshCw, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { JoinPinDialog } from './_components/join-pin-dialog'
import { VoiceRoomCard } from './_components/voice-room-card'
import { VoiceRoomDialog } from './_components/voice-room-dialog'

export default function VoiceRoomsPage() {
  const navigate = useNavigate()
  const pathname = usePathname()
  const { isAuthenticated } = useAuthStore()
  const { withLoading } = useAppLoadingStore()
  const queryClient = useQueryClient()
  const { socket } = useSocket()
  const { setQueryParams } = useQueryParams()

  const {
    params: { page, limit, search, topicType, level, sortBy, sortOrder },
  } = useValidatedSearchParams(voiceRoomListQuerySchema)

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedRoomToJoin, setSelectedRoomToJoin] =
    useState<VoiceRoomItem | null>(null)
  const [isPinDialogOpen, setIsPinDialogOpen] = useState(false)

  const {
    data: response,
    isLoading,
    isRefetching,
    refetch,
  } = useGetVoiceRoomsQuery({
    page,
    limit,
    search,
    topicType,
    level,
    sortBy,
    sortOrder,
  })
  const rooms = response?.data || []

  const { mutateAsync: joinRoomMutation, isPending: isJoining } =
    useJoinVoiceRoomMutation()

  useEffect(() => {
    if (!socket) return

    socket.emit(VOICE_ROOM_SOCKET_EVENTS.LOBBY_JOIN)

    const handleRoomCreated = () => {
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.lists(),
      })
    }

    const handleRoomUpdated = () => {
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.lists(),
      })
    }

    const handleRoomClosed = () => {
      queryClient.invalidateQueries({
        queryKey: VOICE_ROOM_QUERY_KEYS.lists(),
      })
    }

    socket.on(VOICE_ROOM_SOCKET_EVENTS.ROOM_CREATED, handleRoomCreated)
    socket.on(VOICE_ROOM_SOCKET_EVENTS.ROOM_UPDATED, handleRoomUpdated)
    socket.on(VOICE_ROOM_SOCKET_EVENTS.ROOM_CLOSED, handleRoomClosed)

    return () => {
      socket.emit(VOICE_ROOM_SOCKET_EVENTS.LOBBY_LEAVE)
      socket.off(VOICE_ROOM_SOCKET_EVENTS.ROOM_CREATED, handleRoomCreated)
      socket.off(VOICE_ROOM_SOCKET_EVENTS.ROOM_UPDATED, handleRoomUpdated)
      socket.off(VOICE_ROOM_SOCKET_EVENTS.ROOM_CLOSED, handleRoomClosed)
    }
  }, [socket, queryClient])

  const handleCreateClick = () => {
    if (!isAuthenticated) {
      navigate(`${route.login}?returnUrl=${encodeURIComponent(pathname)}`)
      return
    }
    setIsCreateOpen(true)
  }

  const handleJoinClick = (room: VoiceRoomItem) => {
    if (!isAuthenticated) {
      navigate(`${route.login}?returnUrl=${encodeURIComponent(pathname)}`)
      return
    }

    if (room.currentParticipants >= room.maxParticipants) {
      toast.error('Phòng đã đầy, vui lòng chọn phòng khác')
      return
    }

    if (room.isPrivate) {
      setSelectedRoomToJoin(room)
      setIsPinDialogOpen(true)
      return
    }

    doJoinRoom(room.id)
  }

  const doJoinRoom = async (roomId: string, pinCode?: string) => {
    try {
      const res = await withLoading(
        joinRoomMutation({
          id: roomId,
          payload: pinCode ? { pinCode } : undefined,
        }),
      )

      if (typeof window !== 'undefined' && res.data) {
        sessionStorage.setItem(
          VOICE_ROOM_STORAGE_KEYS.token(roomId),
          JSON.stringify(res.data),
        )
      }

      setIsPinDialogOpen(false)
      setSelectedRoomToJoin(null)
      navigate(`${route.voiceRooms}/${roomId}`)
    } catch (err: any) {
      toast.error(err?.message || 'Không thể tham gia phòng')
    }
  }

  return (
    <div className='container mx-auto max-w-7xl px-4 py-8 sm:px-6'>
      <div className='mb-6'>
        <h1 className='text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl'>
          Phòng Luyện Nói
        </h1>
        <p className='text-muted-foreground mt-1.5 text-sm sm:text-base'>
          Phòng luyện nói tiếng Anh tương tác nhóm. Trao đổi theo chủ đề IELTS
          và phản xạ tự do.
        </p>
      </div>

      <div className='mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
        <div className='flex flex-1 flex-col gap-3 sm:flex-row sm:items-center'>
          <SearchInput
            placeholder='Tìm phòng theo tiêu đề...'
            className='w-full sm:max-w-xs'
          />

          <div className='flex flex-wrap items-center gap-2'>
            <Select
              value={topicType || 'ALL'}
              onValueChange={(val) =>
                setQueryParams(
                  { topicType: val === 'ALL' ? null : val },
                  { replace: true },
                )
              }
            >
              <SelectTrigger className='w-full sm:w-[170px]'>
                <SelectValue placeholder='Chủ đề' />
              </SelectTrigger>
              <SelectContent>
                {VOICE_ROOM_TOPIC_FILTER_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={level || 'ALL'}
              onValueChange={(val) =>
                setQueryParams(
                  { level: val === 'ALL' ? null : val },
                  { replace: true },
                )
              }
            >
              <SelectTrigger className='w-full sm:w-[170px]'>
                <SelectValue placeholder='Trình độ' />
              </SelectTrigger>
              <SelectContent>
                {VOICE_ROOM_LEVEL_FILTER_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className='flex items-center gap-2.5 self-end lg:self-auto'>
          <Button
            variant='outline'
            size='icon'
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
            title='Làm mới danh sách'
          >
            <RefreshCw
              className={`h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`}
            />
          </Button>

          <Button
            onClick={handleCreateClick}
            className='flex items-center gap-2 shadow-sm'
          >
            <Plus className='h-4 w-4' />
            <span>Tạo phòng mới</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <Card key={idx} className='p-4'>
              <div className='flex justify-between'>
                <Skeleton className='h-5 w-20' />
                <Skeleton className='h-5 w-12' />
              </div>
              <Skeleton className='mt-4 h-10 w-full' />
              <div className='mt-4 flex justify-between border-t pt-3'>
                <Skeleton className='h-8 w-8 rounded-full' />
                <Skeleton className='h-8 w-24 rounded-full' />
              </div>
            </Card>
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <div className='border-border flex flex-col items-center justify-center rounded-2xl border border-dashed py-16 text-center'>
          <div className='bg-muted/60 text-muted-foreground flex h-16 w-16 items-center justify-center rounded-full'>
            <Volume2 className='h-8 w-8' />
          </div>
          <h3 className='text-foreground mt-4 text-lg font-semibold'>
            Chưa có phòng luyện nói nào đang mở
          </h3>
          <p className='text-muted-foreground mt-1 max-w-sm text-sm'>
            Hãy là người tiên phong tạo phòng đầu tiên để luyện phản xạ tiếng
            Anh cùng các bạn khác nhé!
          </p>
          <Button
            onClick={handleCreateClick}
            className='mt-6 flex items-center gap-2'
          >
            <Plus className='h-4 w-4' />
            <span>Tạo phòng ngay</span>
          </Button>
        </div>
      ) : (
        <div className='space-y-6'>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {rooms.map((room) => (
              <VoiceRoomCard
                key={room.id}
                room={room}
                onJoin={handleJoinClick}
              />
            ))}
          </div>

          <AppPagination meta={response?.meta} />
        </div>
      )}

      <VoiceRoomDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={(newRoomId) => {
          if (newRoomId) {
            doJoinRoom(newRoomId)
          }
        }}
      />

      <JoinPinDialog
        open={isPinDialogOpen}
        onOpenChange={setIsPinDialogOpen}
        room={selectedRoomToJoin}
        onSubmitPin={(pin) => {
          if (selectedRoomToJoin) {
            doJoinRoom(selectedRoomToJoin.id, pin)
          }
        }}
        isPending={isJoining}
      />
    </div>
  )
}
