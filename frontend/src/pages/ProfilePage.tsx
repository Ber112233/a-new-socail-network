import { useParams } from 'react-router-dom'
import Layout from '../components/Common/Layout'
import ProfileCard from '../components/Profile/ProfileCard'

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>()

  return (
    <Layout>
      {username ? (
        <ProfileCard username={username} />
      ) : (
        <p className="py-10 text-center text-gray-400">Usuario no especificado.</p>
      )}
    </Layout>
  )
}
