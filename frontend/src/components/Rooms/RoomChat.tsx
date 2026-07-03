import { useEffect, useRef } from 'react'
import { useRoomMessages } from '../../hooks/useRoomMessages'
import { useAuthStore } from '../../store/authStore'
import Message from './Message'
import MessageInput from './MessageInput'
import LoadingSpinner from '../Common/LoadingSpinner'
import type { Room } from '../../types'

interface Props {
  room: Room
}

export default function RoomChat({ room }: Props) {
  const { messages, loading, sendMessage } = useRoomMessages(room.id)
  const currentUser = useAuthStore((s) => s.user)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="flex h-[70vh] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 p-4">
        <h2 className="font-display text-xl font-bold text-gray-900"># {room.name}</h2>
        {room.description && <p className="text-sm text-gray-500">{room.description}</p>}
        <p className="text-xs text-gray-400">{room.membersCount ?? 0} miembros</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {loading ? (
          <LoadingSpinner text="Cargando mensajes…" />
        ) : messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-400">Todavía no hay mensajes. Rompe el hielo.</p>
        ) : (
          messages.map((m) => <Message key={m.id} message={m} isOwn={m.userID === currentUser?.id} />)
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput onSend={sendMessage} isLoading={loading} />
    </div>
  )
}
