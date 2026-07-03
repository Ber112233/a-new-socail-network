import Layout from '../components/Common/Layout'
import ExplorePanel from '../components/Explore/ExplorePage'

export default function ExplorePage() {
  return (
    <Layout>
      <h1 className="mb-4 font-display text-2xl font-bold text-gray-900">Explorar</h1>
      <ExplorePanel />
    </Layout>
  )
}
