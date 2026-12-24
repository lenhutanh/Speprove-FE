import { SoundButton } from '@/components/shared/audio-player'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { useGetQuestionAudioQuery } from '@/queries'
import { useAppPreference } from '@/store'
import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useRoomPeople } from '../../hooks/use-room-people'
import {
  useRemoveFromRoomMutation,
  useSetSpeakingMutation,
  useTransferHostMutation,
} from '../../voice-room.query'
import type { PinnedQuestion, VoiceRoom } from '../../voice-room.type'
import type { RoomPerson } from '../../voice-room.util'
import { HostActions } from './host-actions'
import { PersonIntroduction } from './person-introduction'
import { Seat } from './seat'

interface StageProps {
  room: VoiceRoom
  isHost: boolean
  /** Undefined when this person has no link to give */
  onInvite?: () => void
}

const showError = (error: Error) => toast.error(error.message)

export function Stage({ room, isHost, onInvite }: StageProps) {
  const people = useRoomPeople(room.host.id)
  const setSpeaking = useSetSpeakingMutation(room.id)
  const transferHost = useTransferHostMutation(room.id)
  const removePerson = useRemoveFromRoomMutation(room.id)
  const [nextHost, setNextHost] = useState<RoomPerson>()
  const [leaver, setLeaver] = useState<RoomPerson>()

  return (
    <section
      aria-label='Chỗ ngồi'
      className='bg-card flex flex-col gap-8 rounded-xl border p-4 sm:p-6 lg:overflow-y-auto'
    >
      <PinnedBox question={room.pinnedQuestion} />
      <div className='grid grid-cols-[repeat(auto-fit,minmax(6.75rem,1fr))] gap-x-2 gap-y-5'>
        {people.map((person) => (
          <Seat
            key={person.id}
            person={person}
            renderMenu={
              person.isMe
                ? undefined
                : (close) => (
                    <>
                      <PersonIntroduction roomId={room.id} person={person} />
                      {isHost && (
                        <HostActions
                          person={person}
                          onSpeakingChange={(canSpeak) => {
                            close()
                            setSpeaking.mutate(
                              { userId: person.id, canSpeak },
                              { onError: showError },
                            )
                          }}
                          onHandOver={() => {
                            close()
                            setNextHost(person)
                          }}
                          onRemove={() => {
                            close()
                            setLeaver(person)
                          }}
                        />
                      )}
                    </>
                  )
            }
          />
        ))}
        {onInvite && people.length < room.maxParticipants && (
          <div className='flex flex-col items-center gap-3 p-1.5'>
            <button
              type='button'
              aria-label='Mời thêm bạn'
              onClick={onInvite}
              className='text-muted-foreground border-muted-foreground/60 hover:bg-accent focus-visible:ring-ring grid size-20 cursor-pointer place-items-center rounded-full border-2 border-dashed outline-none focus-visible:ring-[3px]'
            >
              <UserPlus aria-hidden className='size-7' />
            </button>
            <span aria-hidden className='text-muted-foreground text-sm'>
              Mời thêm
            </span>
          </div>
        )}
      </div>
      {isHost && (
        <p className='text-muted-foreground mt-auto text-sm'>
          Bạn là chủ phòng: bấm vào một người để tắt micro, nhường quyền hoặc
          mời ra.
        </p>
      )}

      <ConfirmDialog
        open={Boolean(nextHost)}
        onOpenChange={() => setNextHost(undefined)}
        title={`Nhường quyền cho ${nextHost?.name}?`}
        description={`${nextHost?.name} sẽ quản lý phòng: ghim câu hỏi, tắt micro, mời người ra và kết thúc phòng. Bạn vẫn ở lại như một thành viên. Muốn lấy lại quyền thì ${nextHost?.name} phải nhường lại cho bạn.`}
        confirmLabel='Nhường quyền'
        cancelLabel='Thôi, để mình giữ'
        onConfirm={() =>
          nextHost && transferHost.mutate(nextHost.id, { onError: showError })
        }
      />
      <ConfirmDialog
        open={Boolean(leaver)}
        onOpenChange={() => setLeaver(undefined)}
        title={`Mời ${leaver?.name} ra khỏi phòng?`}
        description={`${leaver?.name} sẽ rời phòng ngay và không vào lại được phòng này.`}
        confirmLabel='Mời ra'
        cancelLabel='Thôi, giữ lại'
        variant='destructive'
        onConfirm={() =>
          leaver && removePerson.mutate(leaver.id, { onError: showError })
        }
      />
    </section>
  )
}

function PinnedBox({ question }: { question?: PinnedQuestion | null }) {
  const { voiceId } = useAppPreference()
  const audio = useGetQuestionAudioQuery(
    question?.questionId,
    voiceId ?? undefined,
  )

  if (!question) {
    return (
      <p className='bg-mint rounded-xl px-5 py-4.5 text-[17px]'>
        Chưa ghim câu nào. Cả phòng cứ nói chuyện tự do nhé.
      </p>
    )
  }

  return (
    <div className='bg-mint flex items-start justify-between gap-2 rounded-xl px-5 py-4.5'>
      <div className='space-y-1'>
        <p className='text-leaf text-[15px]'>Cả phòng đang luyện câu này</p>
        <h2 lang='en' className='text-[22px] leading-snug font-bold'>
          {question.content}
        </h2>
      </div>
      <SoundButton
        label='Nghe câu hỏi'
        url={audio.data?.data.audioUrl}
        loading={audio.isLoading}
        className='size-11'
      />
    </div>
  )
}
