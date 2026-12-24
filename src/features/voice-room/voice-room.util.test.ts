import { buildRoom } from '@/testing/fixtures/voice-room'
import { describe, expect, it } from 'vitest'
import type { ChatMessage } from './voice-room.type'
import {
  groupMessages,
  inviteLink,
  personStatus,
  readProfile,
  type RoomPerson,
} from './voice-room.util'

const message = (
  id: string,
  senderId: string,
  timestamp: number,
): ChatMessage => ({ id, senderId, senderName: senderId, text: id, timestamp })

describe('invite link', () => {
  const origin = 'https://speprove.test'

  it('is the plain address of a public room', () => {
    expect(inviteLink(buildRoom(), origin)).toBe(
      'https://speprove.test/voice-rooms/room-1',
    )
  })

  it('carries the code of a private room', () => {
    const room = buildRoom({ isPrivate: true, inviteCode: 'k7Qm2x' })
    expect(inviteLink(room, origin)).toBe(
      'https://speprove.test/voice-rooms/room-1?invite=k7Qm2x',
    )
  })

  it('does not exist for someone who has no code to give', () => {
    expect(inviteLink(buildRoom({ isPrivate: true }), origin)).toBeUndefined()
  })
})

describe('groups of messages', () => {
  it('[AC20] puts messages one person sent within a minute together', () => {
    const groups = groupMessages([
      message('1', 'ha', 0),
      message('2', 'ha', 59_000),
      message('3', 'ha', 119_000),
      message('4', 'minh', 119_500),
    ])

    expect(groups.map(({ messages }) => messages.map(({ id }) => id))).toEqual([
      ['1', '2'],
      ['3'],
      ['4'],
    ])
  })

  it('leaves every notice on its own', () => {
    const groups = groupMessages([
      message('1', 'system', 0),
      message('2', 'system', 10),
    ])
    expect(groups.map(({ isNotice }) => isNotice)).toEqual([true, true])
  })
})

describe('status of a person', () => {
  const person: RoomPerson = {
    id: 'ha',
    name: 'Hà',
    isHost: false,
    isMe: false,
    isMuted: false,
    isSpeaking: false,
    isDeafened: false,
    maySpeak: true,
  }

  it.each([
    ['Chủ phòng, bạn', { isHost: true, isMe: true }],
    ['Chủ phòng', { isHost: true }],
    ['Bạn', { isMe: true, isMuted: true }],
    ['Đã tắt micro', { isMuted: true }],
    ['Đang nói', { isSpeaking: true }],
    ['Đang nghe', {}],
  ])('reads "%s"', (expected, changes) => {
    expect(personStatus({ ...person, ...changes })).toBe(expected)
  })
})

it('reads no profile from broken metadata', () => {
  expect(readProfile('{')).toEqual({})
  expect(readProfile()).toEqual({})
  expect(readProfile('{"avatar":"a.png"}')).toEqual({ avatar: 'a.png' })
})
