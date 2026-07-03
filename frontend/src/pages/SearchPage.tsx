import { useSearchParams } from 'react-router-dom'
import Layout from '../components/Common/Layout'
import PostCard from '../components/Feed/PostCard'
import LoadingSpinner from '../components/Common/LoadingSpinner'
import { useSearch } from '../hooks/useSearch'

export default function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const { results, loading } = useSearch(q)

  return (
    <Layout>
      <h1 className="mb-4 font-display text-2xl font-bold text-gray-900">
        Resultados para “{q}”
      </h1>
      {loading ? (
        <LoadingSpinner text="Buscando…" />
      ) : results.length === 0 ? (
        <p className="py-10 text-center text-gray-400">Sin resultados.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {results.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </Layout>
  )
}
