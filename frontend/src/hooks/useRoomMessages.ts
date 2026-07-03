import { useCallback, useEffect, useRef, useState } from 'react'
import { client } from '../amplify'
import {
  roomMessagesByRoom,
  createRoomMessage,
  onCreateRoomMessage,
} from '../graphql/operations'
import { useAuthStore } from '../store/authStore'
import type { RoomMessage } from '../types'

/**
 * Loads the last 50 messages for a room and subscribes to new ones in
 * real-time via an AppSync subscription (WebSocket). Open two browsers on the
 * same room and both receive new messages instantly.
 */
export function useRoomMessages(roomID: string) {
  const [messages, setMessages] = useState<RoomMessage[]>([])
  const [loading, setLoading] = useState(true)
  const seen = useRef<Set<string>>(new Set())

  const push = useCallback((msg: RoomMessage) => {
    if (seen.current.has(msg.id)) return
    seen.current.add(msg.id)
    setMessages((prev) => [...prev, msg])
  }, [])

  useEffect(() => {
    if (!roomID) return
    let active = true
    seen.current = new Set()
    setMessages([])
    setLoading(true)

    ;(async () => {
      try {
        const res = (await client.graphql({
          query: roomMessagesByRoom,
          variables: { roomID, limit: 50, sortDirection: 'ASC' },
        })) as { data: { roomMessagesByRoom: { items: RoomMessage[] } } }
        if (!active) return
        const items = res.data.roomMessagesByRoom.items
        items.forEach((m) => seen.current.add(m.id))
        setMessages(items)
      } catch {
        /* backend not provisioned yet */
      } finally {
        if (active) setLoading(false)
      }
    })()

    const sub = (
      client.graphql({ query: onCreateRoomMessage, variables: { roomID } }) as unknown as {
        subscribe: (o: {
          next: (v: { data: { onCreateRoomMessage: RoomMessage } }) => void
          error: (e: unknown) => void
        }) => { unsubscribe: () => void }
      }
    ).subscribe({
      next: ({ data }) => {
        if (active && data?.onCreateRoomMessage) push(data.onCreateRoomMessage)
      },
      error: () => {},
    })

    return () => {
      active = false
      sub.unsubscribe()
    }
  }, [roomID, push])

  const sendMessage = useCallback(
    async (content: string) => {
      const user = useAuthStore.getState().user
      if (!user || !content.trim()) return
      const res = (await client.graphql({
        query: createRoomMessage,
        variables: { input: { roomID, userID: user.id, username: user.username, content: content.trim() } },
      })) as { data: { createRoomMessage: RoomMessage } }
      // Optimistically add — the subscription may also deliver it (dedup by id).
      push(res.data.createRoomMessage)
    },
    [roomID, push],
  )

  return { messages, loading, sendMessage }
}
