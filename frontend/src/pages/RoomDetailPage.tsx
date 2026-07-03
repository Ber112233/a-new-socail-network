import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../components/Common/Layout'
import RoomChat from '../components/Rooms/RoomChat'
import LoadingSpinner from '../components/Common/LoadingSpinner'
import { useRooms } from '../hooks/useRooms'
import type { Room } from '../types'

export default function RoomDetailPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const { getRoom } = useRooms()
  const [room, setRoom] = useState<Room | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!roomId) return
    ;(async () => {
      try {
        setRoom(await getRoom(roomId))
      } catch {
        setRoom(null)
      } finally {
        setLoading(false)
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId])

  return (
    <Layout>
      <Link to="/rooms" className="mb-3 inline-block text-sm text-primary hover:underline">
        ← Todas las salas
      </Link>
      {loading ? (
        <LoadingSpinner text="Cargando sala…" />
      ) : room ? (
        <RoomChat room={room} />
      ) : (
        <p className="py-10 text-center text-gray-400">Sala no encontrada.</p>
      )}
    </Layout>
  )
}
