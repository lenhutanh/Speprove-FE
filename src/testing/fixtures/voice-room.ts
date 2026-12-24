import type {
  PinnedQuestion,
  VoiceRoom,
} from '@/features/voice-room/voice-room.type'

export const mockPinned: PinnedQuestion = {
  questionId: 'card-1',
  content: 'Describe a trip that did not go as planned',
  part: 2,
  category: 'EVENT',
  bulletPoints: ['Where you were going'],
}

export const buildRoom = (changes: Partial<VoiceRoom> = {}): VoiceRoom => ({
  id: 'room-1',
  title: 'Luyện Part 2 tối thứ Năm',
  topicType: 'PART_2',
  level: 'INTERMEDIATE',
  maxParticipants: 6,
  isPrivate: false,
  host: { id: 'an', name: 'An', avatar: null },
  status: 'ACTIVE',
  currentParticipants: 3,
  speakingPolicy: 'ALL',
  questionPinPolicy: 'HOST_ONLY',
  welcomeMessage: null,
  pinnedQuestion: null,
  createdAt: '2026-12-24T03:00:00.000Z',
  ...changes,
})
