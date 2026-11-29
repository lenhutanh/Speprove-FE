export interface VoiceRoomTokenInfo {
  token: string
  serverUrl: string
}

const roomTokens = new Map<string, VoiceRoomTokenInfo>()

export function setVoiceRoomToken(
  roomId: string,
  info: VoiceRoomTokenInfo,
): void {
  roomTokens.set(roomId, info)
}

export function getVoiceRoomToken(roomId: string): VoiceRoomTokenInfo | null {
  return roomTokens.get(roomId) ?? null
}

export function clearVoiceRoomToken(roomId: string): void {
  roomTokens.delete(roomId)
}
