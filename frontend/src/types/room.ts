import type { User } from './user'

export type RoomType =
  | 'PHILOSOPHER'
  | 'IDEOLOGY'
  | 'TOPIC'
  | 'REGION'
  | 'GENERAL'

export interface Room {
  id: string
  name: string
  description?: string | null
  roomType: RoomType
  membersCount?: number | null
  isMember?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface RoomMessage {
  id: string
  roomID: string
  userID: string
  username?: string | null
  user?: User | null
  content: string
  createdAt: string
}
