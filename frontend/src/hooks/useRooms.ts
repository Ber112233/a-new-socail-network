import { useCallback } from 'react'
import { client } from '../amplify'
import {
  listRooms as listRoomsOp,
  getRoom as getRoomOp,
  createUserRoom,
  deleteUserRoom,
  userRoomsByUser,
  updateRoom,
} from '../graphql/operations'
import { useAuthStore } from '../store/authStore'
import type { Room } from '../types'

export function useRooms() {
  const getRooms = useCallback(async (): Promise<Room[]> => {
    const userID = useAuthStore.getState().user?.id
    const roomsRes = (await client.graphql({
      query: listRoomsOp,
      variables: { limit: 50 },
    })) as { data: { listRooms: { items: Room[] } } }

    let memberRoomIds = new Set<string>()
    if (userID) {
      const memRes = (await client.graphql({
        query: userRoomsByUser,
        variables: { userID, limit: 100 },
      })) as { data: { userRoomsByUser: { items: { roomID: string }[] } } }
      memberRoomIds = new Set(memRes.data.userRoomsByUser.items.map((m) => m.roomID))
    }

    return roomsRes.data.listRooms.items.map((r) => ({ ...r, isMember: memberRoomIds.has(r.id) }))
  }, [])

  const getRoom = useCallback(async (roomID: string): Promise<Room | null> => {
    const res = (await client.graphql({
      query: getRoomOp,
      variables: { id: roomID },
    })) as { data: { getRoom: Room | null } }
    return res.data.getRoom
  }, [])

  const joinRoom = useCallback(async (roomID: string): Promise<void> => {
    const userID = useAuthStore.getState().user?.id
    if (!userID) throw new Error('Not authenticated')
    await client.graphql({ query: createUserRoom, variables: { input: { userID, roomID } } })
    const room = await getRoom(roomID)
    if (room) {
      await client.graphql({
        query: updateRoom,
        variables: { input: { id: roomID, membersCount: (room.membersCount ?? 0) + 1 } },
      })
    }
  }, [getRoom])

  const leaveRoom = useCallback(async (roomID: string, membershipID: string): Promise<void> => {
    await client.graphql({ query: deleteUserRoom, variables: { input: { id: membershipID } } })
    const room = await getRoom(roomID)
    if (room) {
      await client.graphql({
        query: updateRoom,
        variables: { input: { id: roomID, membersCount: Math.max(0, (room.membersCount ?? 1) - 1) } },
      })
    }
  }, [getRoom])

  const getMembership = useCallback(async (roomID: string): Promise<string | null> => {
    const userID = useAuthStore.getState().user?.id
    if (!userID) return null
    const res = (await client.graphql({
      query: userRoomsByUser,
      variables: { userID, limit: 100 },
    })) as { data: { userRoomsByUser: { items: { id: string; roomID: string }[] } } }
    return res.data.userRoomsByUser.items.find((m) => m.roomID === roomID)?.id ?? null
  }, [])

  return { getRooms, getRoom, joinRoom, leaveRoom, getMembership }
}
