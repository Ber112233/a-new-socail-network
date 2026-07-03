import Layout from '../components/Common/Layout'
import RoomList from '../components/Rooms/RoomList'

export default function RoomsPage() {
  return (
    <Layout>
      <h1 className="mb-4 font-display text-2xl font-bold text-gray-900">Salas de debate</h1>
      <RoomList />
    </Layout>
  )
}
