import { Navigate } from 'react-router-dom'
import Layout from '../components/Common/Layout'
import Feed from '../components/Feed/Feed'
import { useAuthStore } from '../store/authStore'

export default function HomePage() {
  const user = useAuthStore((s) => s.user)

  // First-time users take the Philosophy DNA quiz before seeing the feed.
  if (user && !user.philosophyDNA) {
    return <Navigate to="/onboarding" replace />
  }

  return (
    <Layout>
      <h1 className="mb-4 font-display text-2xl font-bold text-gray-900">Tu feed</h1>
      <Feed />
    </Layout>
  )
}
