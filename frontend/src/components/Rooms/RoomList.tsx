import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRooms } from '../../hooks/useRooms'
import LoadingSpinner from '../Common/LoadingSpinner'
import type { Room } from '../../types'

export default function RoomList() {
  const { getRooms, joinRoom, leaveRoom, getMembership } = useRooms()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)

  const load = async () => {
    try {
      setRooms(await getRooms())
    } catch {
      setRooms([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = async (room: Room) => {
    setBusy(room.id)
    try {
      if (room.isMember) {
        const membershipId = await getMembership(room.id)
        if (membershipId) await leaveRoom(room.id, membershipId)
      } else {
        await joinRoom(room.id)
      }
      await load()
    } finally {
      setBusy(null)
    }
  }

  if (loading) return <LoadingSpinner text="Cargando salas…" />

  if (rooms.length === 0) {
    return (
      <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
        No hay salas todavía. Crea las salas iniciales en DynamoDB o vía la consola de AppSync
        (ver README → seeding).
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {rooms.map((room) => (
        <div key={room.id} className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <Link to={`/rooms/${room.id}`} className="font-display text-lg font-bold text-primary hover:underline">
            # {room.name}
          </Link>
          <p className="mt-1 flex-1 text-sm text-gray-600">{room.description}</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-gray-400">{room.membersCount ?? 0} miembros</span>
            <button
              onClick={() => toggle(room)}
              disabled={busy === room.id}
              className={`rounded-full px-4 py-1 text-sm font-semibold disabled:opacity-50 ${
                room.isMember
                  ? 'border border-gray-300 text-gray-600 hover:bg-gray-50'
                  : 'bg-primary text-white hover:bg-purple-800'
              }`}
            >
              {room.isMember ? 'Salir' : 'Unirme'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
